import {
  nextMarkState,
  isStageComplete,
  stageMarksInput,
  executionProgress,
  executionRowLabel,
} from "../src/utilities/project-execution.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import { EXECUTION_STAGES } from "../src/constants/project-execution.constant.ts";

const mark = (state: "done" | "na") => ({ state, by: "דנה", at: "2026-12-08T10:00:00Z" });
const [pipes, evaporators] = EXECUTION_STAGES;

test("an item cycles open, done, not relevant, open", () => {
  assert.equal(nextMarkState(undefined), "done");
  assert.equal(nextMarkState("done"), "na");
  assert.equal(nextMarkState("na"), null);
});

test("a stage is complete when every item is done or not relevant", () => {
  assert.equal(isStageComplete({ evw: mark("done") }, evaporators), false);
  assert.equal(isStageComplete({ evw: mark("done"), evh: mark("na") }, evaporators), true);
});

test("the whole-stage button finishes open items, then undoes only the done ones", () => {
  assert.deepEqual(stageMarksInput({ el: mark("na"), pin: mark("done") }, pipes), {
    itemKeys: ["plumb", "pout"],
    state: "done",
  });
  const finished = {
    el: mark("na"),
    plumb: mark("done"),
    pout: mark("done"),
    pin: mark("done"),
  };
  assert.deepEqual(stageMarksInput(finished, pipes), {
    itemKeys: ["plumb", "pout", "pin"],
    state: null,
  });
  assert.equal(stageMarksInput({ evw: mark("na"), evh: mark("na") }, evaporators), null);
});

test("progress counts marked items out of all fourteen", () => {
  assert.equal(executionProgress({}, EXECUTION_STAGES), 0);
  assert.equal(executionProgress({ el: mark("done"), evw: mark("na") }, EXECUTION_STAGES), 14);
});

test("row labels prefer the apartment number and add the floor", () => {
  assert.equal(
    executionRowLabel({ name: "בניין א", apartment: "12", floor: 3 }),
    "דירה 12 · קומה 3",
  );
  assert.equal(executionRowLabel({ name: "וילה", apartment: null, floor: null }), "וילה");
});
