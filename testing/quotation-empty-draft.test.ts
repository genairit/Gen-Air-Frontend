import { test } from "node:test";
import assert from "node:assert/strict";
import type { IQuotation } from "../src/interfaces/quotation.interface.ts";
import { findEmptyDraft, isEmptyDraft } from "../src/utilities/quotation-empty-draft.utility.ts";

const quote = (over: Record<string, unknown>) =>
  ({
    id: "q",
    status: "draft",
    archivedAt: null,
    totals: { subtotal: "0.00" },
    sections: [],
    ...over,
  }) as unknown as IQuotation;

test("a draft with no lines and no amount is empty, anything else is not", () => {
  assert.equal(isEmptyDraft(quote({})), true);
  assert.equal(isEmptyDraft(quote({ sections: [{ items: [{}] }] })), false);
  assert.equal(isEmptyDraft(quote({ totals: { subtotal: "150.00" } })), false);
  assert.equal(isEmptyDraft(quote({ status: "approved" })), false);
  assert.equal(isEmptyDraft(quote({ archivedAt: "2026-12-01" })), false);
});

test("the first empty draft of a newest-first list is reused", () => {
  const list = [quote({ id: "a", status: "approved" }), quote({ id: "b" }), quote({ id: "c" })];
  assert.equal(findEmptyDraft(list)?.id, "b");
  assert.equal(findEmptyDraft([quote({ status: "review" })]), null);
});
