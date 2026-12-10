import {
  countForTab,
  sumOpenPretax,
  tabToServerStatus,
  quotationClientLabel,
  filterQuotationsByTab,
} from "../src/utilities/quotation-list.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IQuotation } from "../src/interfaces/quotation.interface.ts";

const quotation = (over: Partial<IQuotation>): IQuotation =>
  ({
    id: "q",
    status: "draft",
    customerName: "משה כהן",
    projectName: "בניין א",
    totals: { pretax: "1000" },
    ...over,
  }) as IQuotation;

const counts = { all: 10, draft: 4, review: 2, approved: 1, cancelled: 3, followUp: 2 };

test("open and all load every status, a status tab loads that status", () => {
  assert.equal(tabToServerStatus("open"), null);
  assert.equal(tabToServerStatus("all"), null);
  assert.equal(tabToServerStatus("review"), "review");
});

test("the open tab hides cancelled quotations", () => {
  const rows = [quotation({ id: "1" }), quotation({ id: "2", status: "cancelled" })];
  assert.deepEqual(
    filterQuotationsByTab(rows, "open").map(row => row.id),
    ["1"],
  );
  assert.equal(filterQuotationsByTab(rows, "all").length, 2);
});

test("tab counts come from the status counts", () => {
  assert.equal(countForTab(counts, "all"), 10);
  assert.equal(countForTab(counts, "open"), 7);
  assert.equal(countForTab(counts, "draft"), 4);
  assert.equal(countForTab(null, "draft"), undefined);
});

test("the total skips cancelled quotations", () => {
  const rows = [
    quotation({ totals: { pretax: "1000" } as IQuotation["totals"] }),
    quotation({ totals: { pretax: "500.5" } as IQuotation["totals"] }),
    quotation({ status: "cancelled", totals: { pretax: "9999" } as IQuotation["totals"] }),
  ];
  assert.equal(sumOpenPretax(rows), 1500.5);
});

test("client label joins customer and project, with a fallback", () => {
  assert.equal(quotationClientLabel(quotation({}), "ללא פרויקט"), "משה כהן · בניין א");
  assert.equal(
    quotationClientLabel(quotation({ projectName: null }), "ללא פרויקט"),
    "משה כהן · ללא פרויקט",
  );
});

test("the follow-up tab loads every status server-side flagged and counts the unanswered sent ones", () => {
  assert.equal(tabToServerStatus("follow"), null);
  assert.equal(countForTab(counts, "follow"), 2);
});
