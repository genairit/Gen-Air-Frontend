import {
  projectPhase,
  isProjectPhase,
  projectKindGroup,
  projectPhaseLabel,
  toKindGroupOptions,
} from "../src/utilities/project-phase.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("falls back to not started until a phase is set", () => {
  assert.equal(projectPhase({}), "not_started");
  assert.equal(projectPhase({ phase: null }), "not_started");
  assert.equal(projectPhase({ phase: "bogus" }), "not_started");
  assert.equal(projectPhaseLabel({ phase: "execution" }), "בביצוע");
  assert.equal(isProjectPhase("done"), true);
});

test("groups the prototype project kinds for the list chips", () => {
  assert.equal(projectKindGroup("דירת יוקרה"), "לקוחות פרטיים");
  assert.equal(projectKindGroup("מכרז"), "מכרזים");
  assert.equal(projectKindGroup("תכנון"), null);
});

test("kind chips: groups join their type ids, unknown kinds stay single", () => {
  const options = toKindGroupOptions([
    { id: "a", name: "דירה פרטית" },
    { id: "b", name: "דירת יוקרה" },
    { id: "c", name: "מכרז" },
    { id: "d", name: "סוג ישן" },
  ]);
  assert.deepEqual(options, [
    { id: "a,b", label: "לקוחות פרטיים" },
    { id: "c", label: "מכרזים" },
    { id: "d", label: "סוג ישן" },
  ]);
});
