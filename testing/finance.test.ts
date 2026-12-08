import {
  sumFinance,
  filterFinanceRows,
  countFinanceFilter,
} from "../src/utilities/finance.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IFinanceRow } from "../src/interfaces/finance.interface.ts";

const row = (over: Partial<IFinanceRow>): IFinanceRow => ({
  projectId: "p1",
  projectName: "מגדלי הים",
  customerName: "אלון בנייה",
  phase: null,
  orderTotal: 1000,
  submitted: 400,
  paid: 300,
  balance: 700,
  dueNow: 100,
  ...over,
});

const rows = [
  row({}),
  row({ projectId: "p2", projectName: "וילה", customerName: null, balance: 0, dueNow: 0 }),
  row({ projectId: "p3", projectName: "מגדל", orderTotal: null, balance: null, dueNow: null }),
];

test("filters by what is due now, by open balance, and by search", () => {
  assert.equal(filterFinanceRows(rows, "now", "").length, 1);
  assert.equal(filterFinanceRows(rows, "balance", "").length, 1);
  assert.equal(filterFinanceRows(rows, "all", "וילה").length, 1);
  assert.equal(filterFinanceRows(rows, "all", "אלון").length, 2);
  assert.equal(countFinanceFilter(rows, "all"), 3);
});

test("totals skip unknown amounts", () => {
  assert.equal(sumFinance(rows, "orderTotal"), 2000);
  assert.equal(sumFinance(rows, "dueNow"), 100);
  assert.equal(sumFinance(rows, "balance"), 700);
});
