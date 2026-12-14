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
    width: 2160,
    height: 3840,
    title: "Aurora wallpaper",
    url: "https://upload.wikimedia.org/wikipedia/commons/1/12/123_abcd_b.jpg",
    source: "wikimedia",
    mature: false,
    license: "cc0",
    foreign_landing_url: "https://commons.wikimedia.org/w/index.php?curid=123",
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
        assert.ok(url.includes("aurora%20borealis"));
        assert.ok(url.includes("aspect_ratio=tall"));
        assert.ok(url.startsWith("https://api.openverse.org/"));
        return {
          results: [
            eligible,
            eligible,
            {
              ...eligible,
              url: "https://upload.wikimedia.org/wikipedia/commons/1/12/124_abcd_b.jpg",
              width: 3840,
              height: 2160,
            },
            {
              ...eligible,
              url: "https://upload.wikimedia.org/wikipedia/commons/1/12/125_abcd_b.jpg",
              title: "Product mockup",
            },
            {
              ...eligible,
              url: "https://upload.wikimedia.org/wikipedia/commons/1/12/126_abcd_b.jpg",
              width: 540,
              height: 960,
            },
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

test("all 25 flat wallpapers have aligned nonconstant 37 by 65 depth fields", () => {
  const fields = JSON.parse(
    readFileSync(
      new URL("../src/features/wallpapers/depthMaps.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(Object.keys(fields).length, 25);
  for (let i = 0; i < 25; i++) {
    const [ratio, raw] = fields["w" + i].split(":");
    assert.ok(Number(ratio) > 0);
    const pixels = Buffer.from(raw, "base64");
    assert.equal(pixels.length, 37 * 65);
    assert.ok(new Set(pixels).size > 8);
    const image = readFileSync(
      new URL("../assets/wallpapers/w" + i + ".webp", import.meta.url),
    );
    assert.equal(image.toString("ascii", 8, 12), "WEBP");
  }
});
test("Wikimedia results are checked before ranking and reject unrelated cosplay queries", () => {
  const api = service("features/wallpapers/pixabayApi.ts", {
    "expo-file-system": {},
    "../../store/useAppStore": {},
    "../online/store": {},
    "../online/request": { ServiceError: Error },
  });
  const photo = (id, patch = {}) => ({
    id: "12345678-1234-1234-1234-123456789012",
    source: "wikimedia",
    license: "cc0",
    mature: false,
    title: "Naruto cosplay",
    width: 1080,
    height: 1440,
    url: "https://upload.wikimedia.org/wikipedia/commons/1/12/" + id + ".jpg",
    foreign_landing_url:
      "https://commons.wikimedia.org/w/index.php?curid=" + id,
    ...patch,
  });
  const results = [
    photo(1),
    photo(2, { title: "Naruto bridge" }),
    photo(3, { width: 2160, height: 3840 }),
    photo(4, { license: "by" }),
    photo(5, { filesize: 13000000 }),
    photo(6, { mature: true }),
    photo(7, { url: "https://upload.wikimedia.org.fake/a.jpg" }),
    photo(8, { width: 1920, height: 1080 }),
  ];
  const hits = api.selectResults({ results }, "Naruto");
  assert.equal(hits.length, 2);
  assert.equal(hits[0].id, 3);
  assert.equal(hits[1].id, 1);
});

test("a preview falls back once, then retries without affecting adjacent cards", () => {
  const { newPreviewAttempt, failPreviewAttempt } = service(
    "features/wallpapers/remotePreview.ts",
    {},
  );
  const thumbnail = newPreviewAttempt();
  const adjacent = newPreviewAttempt();
  const full = failPreviewAttempt(thumbnail, thumbnail, true);
  assert.equal(full.stage, "full");
  const unavailable = failPreviewAttempt(full, full, true);
  assert.equal(unavailable.stage, "unavailable");
  const retry = newPreviewAttempt();
  assert.equal(retry.stage, "thumbnail");
  assert.equal(adjacent.stage, "thumbnail");
  assert.equal(failPreviewAttempt(retry, full, true), retry);
});

test("a preview ignores repeated errors and does not retry the same fallback URL", () => {
  const { newPreviewAttempt, failPreviewAttempt } = service(
    "features/wallpapers/remotePreview.ts",
    {},
  );
  const thumbnail = newPreviewAttempt();
  const full = failPreviewAttempt(thumbnail, thumbnail, true);
  assert.equal(failPreviewAttempt(full, thumbnail, true), full);
  const unavailable = failPreviewAttempt(thumbnail, thumbnail, false);
  assert.equal(unavailable.stage, "unavailable");
  assert.equal(
    failPreviewAttempt(unavailable, unavailable, false),
    unavailable,
  );
});
