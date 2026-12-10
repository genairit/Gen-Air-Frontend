import { test } from "node:test";
import assert from "node:assert/strict";
import { ROUTE_PATHS } from "../src/constants/routes.constant.ts";
import { APP_NAVIGATION_ITEMS } from "../src/constants/navigation.constant.ts";
import { NAVIGATION_PERMISSIONS } from "../src/constants/navigation-permission.constant.ts";

/** The prototype NAV array order (docs/prototype/index.html, ROUTING & NAV); app-only pages come after tracking. */
const PROTOTYPE_ORDER = [
  ROUTE_PATHS.DASHBOARD,
  ROUTE_PATHS.HOME,
  ROUTE_PATHS.TASKS,
  ROUTE_PATHS.BOARD,
  ROUTE_PATHS.QUOTATIONS,
  ROUTE_PATHS.BOQS,
  ROUTE_PATHS.CUSTOMERS,
  ROUTE_PATHS.CONTACTS,
  ROUTE_PATHS.AIRFLOW,
  ROUTE_PATHS.PLANS,
  ROUTE_PATHS.STOCK,
  ROUTE_PATHS.PURCHASING,
  ROUTE_PATHS.FINANCE,
  ROUTE_PATHS.CATALOGUE,
  ROUTE_PATHS.ASSISTANT,
  ROUTE_PATHS.TRACKING,
];

test("the sidebar lists the prototype's 16 pages in the prototype order, settings last", () => {
  const ids = APP_NAVIGATION_ITEMS.map(item => item.id);
  assert.deepEqual(ids.slice(0, PROTOTYPE_ORDER.length), PROTOTYPE_ORDER);
  assert.equal(ids.at(-1), ROUTE_PATHS.SETTINGS);
});

test("finance, dashboard, tracking and settings-only pages are permission gated", () => {
  for (const id of [
    ROUTE_PATHS.FINANCE,
    ROUTE_PATHS.DASHBOARD,
    ROUTE_PATHS.TRACKING,
    ROUTE_PATHS.PLANS,
  ]) {
    assert.ok(NAVIGATION_PERMISSIONS[id], id);
  }
});
