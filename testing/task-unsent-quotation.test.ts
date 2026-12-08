import { test } from "node:test";
import assert from "node:assert/strict";
import { isUnsentQuotation } from "../src/utilities/task-quotation.utility.ts";
import type { ITaskQuotationSummary } from "../src/interfaces/task-quotation.interface.ts";

const quote = (
  status: ITaskQuotationSummary["status"],
  isSent: boolean,
): ITaskQuotationSummary => ({ id: "q", number: "1", status, isSent, isPrimary: true });

test("a draft, a quote in review and an approved quote never sent all stop the task from closing", () => {
  assert.equal(isUnsentQuotation(quote("draft", false)), true);
  assert.equal(isUnsentQuotation(quote("review", false)), true);
  assert.equal(isUnsentQuotation(quote("approved", false)), true);
});

test("an approved quote that went to the customer does not", () => {
  assert.equal(isUnsentQuotation(quote("approved", true)), false);
});
