import {
  sumFinance,
  financeHandlers,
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
  stage: null,
  handler: null,
  followUpOn: null,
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

test("filters by collection stage chip and by handler, and lists the handlers", () => {
  const staged = [
    row({ stage: "claim", handler: "דנה" }),
    row({ projectId: "p2", stage: "collection", handler: "אבי" }),
    row({ projectId: "p3", stage: "collection", handler: "דנה" }),
  ];
  assert.equal(filterFinanceRows(staged, "collection", "").length, 2);
  assert.equal(filterFinanceRows(staged, "claim", "").length, 1);
  assert.equal(filterFinanceRows(staged, "execution", "").length, 0);
  assert.equal(filterFinanceRows(staged, "all", "", "דנה").length, 2);
  assert.equal(countFinanceFilter(staged, "collection", "דנה"), 1);
  assert.deepEqual(financeHandlers(staged), ["אבי", "דנה"]);
});
