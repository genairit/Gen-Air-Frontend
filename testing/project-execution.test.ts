import {
  termsInputOf,
  nextMarkState,
  stageDraftsOf,
  draftTotalPct,
  isStageComplete,
  stageMarksInput,
  executionProgress,
  executionRowLabel,
} from "../src/utilities/project-execution.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const mark = (state: "done" | "na") => ({ state, by: "דנה", at: "2026-12-08T10:00:00Z" });
const item = (key: string, label: string) => ({ key, label });
const EXECUTION_STAGES = [
  {
    id: "s1",
    name: "צנרות",
    pct: 10,
    items: [item("el", "a"), item("plumb", "b"), item("pout", "c"), item("pin", "d")],
  },
  { id: "s2", name: "מאיידים", pct: 40, items: [item("evw", "e"), item("evh", "f")] },
  {
    id: "s3",
    name: "מעבים",
    pct: 50,
    items: [item("th", "g"), item("fan", "h"), item("cond", "i")],
  },
  {
    id: "s4",
    name: "גרילים",
    pct: 0,
    items: [item("box", "j"), item("svc", "k"), item("gr", "l")],
  },
  { id: "s5", name: "מסירה", pct: 0, items: [item("run", "m"), item("hand", "n")] },
];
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

test("editing drafts: items are lines, empty stages are dropped, percentages are clamped", () => {
  const drafts = [
    { name: " שלב ", pct: 60, itemsText: "א\n\n ב \n" },
    { name: "ריק", pct: 20, itemsText: "  " },
    { name: "", pct: 20, itemsText: "ג" },
    { name: "יתר", pct: 140, itemsText: "ד" },
  ];
  assert.deepEqual(termsInputOf(drafts).stages, [
    { name: "שלב", pct: 60, items: ["א", "ב"] },
    { name: "יתר", pct: 100, items: ["ד"] },
  ]);
  assert.equal(draftTotalPct(drafts), 240);
  assert.equal(stageDraftsOf([evaporators])[0].itemsText, "e\nf");
});
