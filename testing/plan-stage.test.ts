import { test } from "node:test";
import assert from "node:assert/strict";
import { planStageIndex } from "../src/utilities/plan-stage.utility.ts";
import {
  PLAN_STAGES,
  DRAWING_STATUS_LABELS,
} from "../src/constants/engineering-drawing.constant.ts";

test("maps every stored drawing status onto a stepper stage", () => {
  for (const status of Object.keys(DRAWING_STATUS_LABELS)) {
    assert.notEqual(planStageIndex(status), -1, status);
  }
});

test("follows the prototype's five stages in order", () => {
  assert.equal(PLAN_STAGES.length, 5);
  assert.deepEqual(
    ["planning", "review", "ready", "sent", "accepted", "returned", "complete", "executing"].map(
      planStageIndex,
    ),
    [0, 1, 1, 2, 3, 3, 4, 4],
  );
  assert.equal(planStageIndex("unknown"), -1);
});

test("uses the prototype's wording for plan statuses", () => {
  assert.equal(DRAWING_STATUS_LABELS.returned, "הערות לתיקון");
  assert.equal(DRAWING_STATUS_LABELS.complete, "מאושרת לביצוע");
});
