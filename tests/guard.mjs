import test from "node:test";
import assert from "node:assert/strict";
import { initial, transition } from "../src/features/battery/batteryUtils.ts";
import { isQuiet } from "../src/features/speech/quiet.ts";
test("only one alert per crossing per session, even after reload", () => {
  let state = initial;
  const events = [];
  for (const n of [
    null,
    21,
    21,
    84,
    85,
    84,
    85,
    99,
    100,
    ...Array(1000).fill(100),
    99,
    100,
    null,
    null,
    77,
    85,
    100,
  ]) {
    const step = transition(
      JSON.parse(JSON.stringify(state)),
      n !== null,
      n ?? 100,
      null,
      85,
    );
    if (step.event) events.push(step.event);
    state = step.next;
  }
  assert.deepEqual(events, [
    "onPlugIn",
    "onTargetReached",
    "onFullCharge",
    "onUnplug",
    "onPlugIn",
    "onTargetReached",
    "onFullCharge",
  ]);
});
test("full wins when target is 100", () =>
  assert.equal(
    transition({ ...initial, plug: true }, true, 100, 30, 100).event,
    "onFullCharge",
  ));
test("temperature warning latches", () => {
  const first = transition({ ...initial, plug: true }, true, 50, 45, 85);
  assert.equal(first.event, "onHighTemp");
  assert.equal(transition(first.next, true, 51, 46, 85).event, null);
});
test("overnight quiet hours", () =>
  assert.deepEqual(
    [22, 23, 0, 6, 7].map((h) => isQuiet(h, 23, 7)),
    [false, true, true, true, false],
  ));
test("daytime and all-day mute", () => {
  assert.equal(isQuiet(15, 9, 15), false);
  assert.equal(isQuiet(9, 9, 15), true);
  assert.equal(isQuiet(4, 7, 7), true);
});
import { renderPhrase } from "../src/features/speech/quiet.ts";
test("quiet times after midnight belong to the starting day", () => {
  assert.equal(isQuiet(2, 23, 7, 1, [0]), true);
  assert.equal(isQuiet(2, 23, 7, 0, [0]), false);
  assert.equal(isQuiet(6, 23, 7, 0, [6]), true);
});
test("message fields accept zero, fallback and literal name", () => {
  assert.equal(
    renderPhrase(" {name} {level}/{target} {temperature} {level}", {
      name: "$1",
      level: 0,
      target: 85,
    }),
    "$1 0/85 unavailable 0",
  );
});
test("low warning resets after reconnection", () => {
  const low = transition(initial, false, 25, null, 85, 25);
  assert.equal(low.event, "onLow");
  assert.equal(transition(low.next, false, 24, null, 85, 25).event, null);
  const plug = transition(low.next, true, 30, null, 85).next;
  const unplug = transition(plug, false, 30, null, 85).next;
  assert.equal(transition(unplug, false, 19, null, 85).event, "onLow");
});
test("charge pause while plugged and custom heat threshold", () => {
  const plug = transition(initial, true, 60, 38, 85).next;
  const paused = transition(plug, true, 61, 38, 85, 20, 40, false);
  assert.equal(paused.event, "onInterrupted");
  assert.equal(
    transition(paused.next, true, 61, 38, 85, 20, 40, false).event,
    null,
  );
  assert.equal(
    transition(paused.next, true, 61, 40, 85, 20, 40, true).event,
    "onHighTemp",
  );
});

test("every configured target fires at its boundary and resets on unplug", () => {
  for (let target = 2; target < 100; target++) {
    let state = transition(initial, true, 1, null, target).next;
    for (const level of [target - 1, target, target - 1, target]) {
      const step = transition(state, true, level, null, target);
      assert.equal(
        step.event,
        level === target && !state.target ? "onTargetReached" : null,
      );
      state = step.next;
    }
    assert.deepEqual(transition(state, false, 100, null, target).next, initial);
  }
});
test("temperature has priority at a simultaneous target crossing and remains latched", () => {
  const plugged = transition(initial, true, 74, null, 75).next;
  const hot = transition(plugged, true, 75, 45, 75);
  assert.equal(hot.event, "onHighTemp");
  assert.equal(hot.next.target, true);
  assert.equal(transition(hot.next, true, 76, 46, 75).event, null);
  assert.equal(transition(hot.next, true, 100, 46, 75).event, "onFullCharge");
});
