import {
  groupByPhase,
  topOpenBills,
  computeFigures,
} from "../src/utilities/finance-dashboard.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IFinanceRow } from "../src/interfaces/finance.interface.ts";

const row = (over: Partial<IFinanceRow>): IFinanceRow => ({
  projectId: "p1",
  projectName: "מגדלי הים",
  customerName: null,
  phase: "execution",
  orderTotal: 1000,
  submitted: 400,
  paid: 300,
  balance: 700,
  dueNow: 100,
  ...over,
});

const rows = [
  row({}),
  row({ projectId: "p2", phase: "done", orderTotal: 500, submitted: 500, paid: 500, dueNow: 0 }),
  row({ projectId: "p3", phase: null, orderTotal: null, submitted: 0, paid: 0, dueNow: null }),
];

test("figures separate active projects, open bills and amounts due now", () => {
  const figures = computeFigures(rows);
  assert.equal(figures.activeOrders, 1000);
  assert.equal(figures.activeCount, 2);
  assert.equal(figures.openBills, 100);
  assert.equal(figures.openBillsCount, 1);
  assert.equal(figures.dueNow, 100);
  assert.equal(figures.unbilled, 600);
  assert.equal(figures.paidToDate, 800);
});

test("top open bills lists the biggest unpaid bills first", () => {
  const list = topOpenBills([
    row({ projectId: "a", submitted: 300, paid: 100 }),
    row({ projectId: "b", submitted: 900, paid: 100 }),
    row({ projectId: "c", submitted: 50, paid: 50 }),
  ]);
  assert.deepEqual(
    list.map(item => item.projectId),
    ["b", "a"],
  );
});

test("a project without a phase sits in the not-started column; cards sort by due now", () => {
  const columns = groupByPhase([...rows, row({ projectId: "p4", dueNow: 900 })]);
  assert.deepEqual(
    columns.map(column => column.count),
    [1, 0, 2, 1],
  );
  assert.equal(columns[2].cards[0].projectId, "p4");
});
