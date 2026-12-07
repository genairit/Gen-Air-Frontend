import {
  TASK_TYPE_LABELS,
  TASK_TYPE_VALUES,
  isProtectedTaskType,
  TASK_TYPE_PICK_VALUES,
} from "../src/constants/task-type.constant.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("has the prototype's six task types with labels", () => {
  assert.equal(TASK_TYPE_VALUES.length, 6);
  assert.deepEqual(
    TASK_TYPE_VALUES.map(type => TASK_TYPE_LABELS[type]),
    ["הצעת מחיר", "תוכנית", "כללי", "הזמנה", "כתב כמויות", "גבייה"],
  );
});

test("hides billing from the picker and protects only quotation and planning", () => {
  assert.equal(TASK_TYPE_PICK_VALUES.includes("billing"), false);
  assert.equal(TASK_TYPE_PICK_VALUES.length, 5);
  assert.deepEqual(TASK_TYPE_VALUES.filter(isProtectedTaskType), ["quotation", "planning"]);
});
