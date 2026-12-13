import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

// Exercise the app's actual SQL and intent parser with local adapters for phone APIs.
function service(path, modules) {
  const source = readFileSync(
    new URL("../src/" + path, import.meta.url),
    "utf8",
  );
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    AbortController,
    setTimeout,
    clearTimeout,
    FormData,
    process: { env: {} },
    require: (id) => {
      assert.ok(id in modules, id);
      return modules[id];
    },
  });
  return exports;
}
test("SQLite keeps one active session, ignores duplicate ends and averages completed sessions", () => {
  const sqlite = new DatabaseSync(":memory:");
  const api = service("database/db.ts", {
    "expo-sqlite": {
      openDatabaseSync: () => ({
        execSync: (sql) => sqlite.exec(sql),
        runSync: (sql, ...args) => sqlite.prepare(sql).run(...args),
        getFirstSync: (sql) => sqlite.prepare(sql).get(),
        getAllSync: (sql, ...args) => sqlite.prepare(sql).all(...args),
      }),
    },
  });
  api.startChargingSession(40, null);
  api.startChargingSession(45, 36);
  assert.equal(api.getRecentSessions().length, 1);
  assert.equal(api.getBatteryStats().count, 0);
  api.endChargingSession(70);
  api.endChargingSession(88);
  api.startChargingSession(60, 33);
  api.endChargingSession(80);
  assert.equal(api.getBatteryStats().gain, 25);
  assert.equal(api.getRecentSessions(1)[0].start_level, 60);
  sqlite.close();
});
test("voice commands respect bounds and retain other messages", () => {
  const state = { phrases: { onUnplug: "Bye" } };
  const api = service("features/speech/whisperService.ts", {
    "../online/store": {},
    "../online/request": {},
    "expo-file-system": {},
    "../../store/useAppStore": {
      update: (patch) => Object.assign(state, patch),
      useAppStore: { getState: () => state },
    },
  });
  assert.equal(api.command("Set alarm to 80 percent."), true);
  assert.equal(api.command("Set alarm to 101%"), false);
  assert.equal(state.targetChargePercent, 80);
  api.command("Mute voice");
  assert.equal(state.voiceEnabled, false);
  api.command("Turn on voice");
  assert.equal(state.voiceEnabled, true);
  api.command("Set plug in message to Hello there");
  assert.equal(state.phrases.onPlugIn, "Hello there");
  assert.equal(state.phrases.onUnplug, "Bye");
});
test("online photo lookup is opt-in, caches and filters unlicensed or untrusted sources", async () => {
  let enabled = false,
    cache,
    calls = 0;
  const eligible = {
    url: "https://live.staticflickr.com/65535/123_abcd_b.jpg",
    source: "flickr",
    license: "cc0",
    foreign_landing_url: "https://www.flickr.com/photos/1234@N00/123",
  };
  const api = service("features/wallpapers/pixabayApi.ts", {
    "expo-file-system": {},
    "../../store/useAppStore": {
      disk: { getString: () => cache, set: (_, s) => (cache = s) },
    },
    "../online/store": { useOnline: { getState: () => ({ images: enabled }) } },
    "../online/request": {
      ServiceError: Error,
      request: async (url) => {
        calls++;
        assert.ok(url.startsWith("https://api.openverse.org/"));
        return {
          results: [
            eligible,
            { ...eligible, license: "by" },
            { ...eligible, mature: true },
            { ...eligible, url: "https://example.org/1.jpg" },
            { ...eligible, foreign_landing_url: "https://example.org/" },
          ],
        };
      },
    },
  });
  assert.equal((await api.photos("aurora")).length, 0);
  assert.equal(calls, 0);
  enabled = true;
  assert.equal((await api.photos("aurora"))[0].id, 123);
  assert.equal((await api.photos("aurora")).length, 1);
  assert.equal(calls, 1);
  enabled = false;
  assert.equal((await api.photos("aurora")).length, 0);
});
test("transient service errors retry once for reads only", async () => {
  let calls = 0;
  const api = service("features/online/request.ts", {
    "expo/fetch": {
      fetch: async () => ({
        status: ++calls === 2 ? 200 : 503,
        ok: calls === 2,
      }),
    },
  });
  assert.equal(await api.request("https://example.org", (r) => r.status), 200);
  assert.equal(calls, 2);
  await assert.rejects(
    api.request("https://example.org", () => 0, { method: "POST" }),
    /rejected/,
  );
  assert.equal(calls, 3);
});
test("rate limits do not retry or expose raw responses", async () => {
  let calls = 0;
  const api = service("features/online/request.ts", {
    "expo/fetch": {
      fetch: async () => {
        calls++;
        return { status: 429 };
      },
    },
  });
  await assert.rejects(
    api.request("https://example.org", () => 0),
    /quota/,
  );
  assert.equal(calls, 1);
});
test("dictation is unavailable without credentials", async () => {
  const api = service("features/speech/whisperService.ts", {
    "../online/store": { getKey: async () => null },
    "../online/request": { ServiceError: Error },
    "expo-file-system": {},
    "../../store/useAppStore": {},
  });
  await assert.rejects(api.transcribe("file:///clip.m4a"), /Add your key/);
});
