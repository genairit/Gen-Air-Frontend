import { withNavigationCounts } from "../src/utilities/navigation-count.utility.ts";
import { ROUTE_PATHS } from "../src/constants/routes.constant.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const counts = {
  tasks: 3,
  quotations: 9,
  projects: 12,
  customers: null,
  contacts: 7,
  catalogue: 100,
};

const items = [
  { id: ROUTE_PATHS.TASKS, label: "משימות" },
  { id: ROUTE_PATHS.CUSTOMERS, label: "לקוחות" },
  { id: ROUTE_PATHS.SETTINGS, label: "הגדרות" },
];

test("adds a count to the entries that have one", () => {
  const result = withNavigationCounts(items, counts);
  assert.equal(result[0].count, 3);
});

test("keeps a hidden (null) count and leaves other entries alone", () => {
  const result = withNavigationCounts(items, counts);
  assert.equal(result[1].count, null);
  assert.equal("count" in result[2], false);
});

test("returns the entries unchanged while counts are loading", () => {
  assert.deepEqual(withNavigationCounts(items, undefined), items);
});
