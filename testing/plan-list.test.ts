import { test } from "node:test";
import assert from "node:assert/strict";
import type { IPlanListEntry } from "../src/interfaces/plan-list.interface.ts";
import { countForPlanTab, filterPlans } from "../src/utilities/plan-list.utility.ts";

const plan = (over: Partial<IPlanListEntry>): IPlanListEntry => ({
  id: "1",
  projectId: "p1",
  projectName: "מגדלי הים",
  parentProjectId: null,
  parentProjectName: null,
  executionStatus: null,
  status: "review",
  version: 1,
  submitterName: "דנה כהן",
  updatedAt: "2026-12-01T10:00:00Z",
  ...over,
});

const plans = [
  plan({ id: "a", status: "executing" }),
  plan({ id: "b", status: "sent", projectName: "וילה" }),
  plan({ id: "c", status: "review", updatedAt: "2026-12-05T10:00:00Z" }),
  plan({ id: "d", status: "review" }),
];

test("open excludes plans sent to execution and counts match the tabs", () => {
  assert.equal(countForPlanTab(plans, "open"), 3);
  assert.equal(countForPlanTab(plans, "all"), 4);
  assert.equal(countForPlanTab(plans, "review"), 2);
});

test("rows sort by status order, newest first within a status", () => {
  assert.deepEqual(
    filterPlans(plans, "open", "").map(item => item.id),
    ["c", "d", "b"],
  );
});

test("search matches project or owner", () => {
  assert.equal(filterPlans(plans, "all", "וילה").length, 1);
  assert.equal(filterPlans(plans, "all", "כהן").length, 4);
});
