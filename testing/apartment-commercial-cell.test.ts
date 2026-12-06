import {
  getPlanChip,
  getOrderChip,
  getOrderAmount,
  getQuotationChip,
} from "../src/utilities/apartment-commercial-cell.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import { theme } from "../src/constants/theme.constants.ts";

const EMPTY = { hasOrder: false, orderTotal: null, plan: null, quotation: null };

test("shows no chips for an apartment without quotation, order or plan", () => {
  assert.equal(getQuotationChip(EMPTY), null);
  assert.equal(getOrderChip(EMPTY), null);
  assert.equal(getPlanChip(EMPTY), null);
  assert.equal(getQuotationChip(undefined), null);
});

test("labels the newest quotation by status with its number", () => {
  const chip = getQuotationChip({ ...EMPTY, quotation: { status: "review", number: "Q-12" } });
  assert.deepEqual(chip, { label: "בבדיקה", caption: "Q-12", dotColor: theme.colors.warning });
});

test("marks an approved accepted quotation as moved to order", () => {
  const commercial = { ...EMPTY, hasOrder: true, quotation: { status: "approved", number: "Q-9" } };
  assert.equal(getQuotationChip(commercial)?.label, "עבר להזמנה");
  assert.equal(getOrderChip(commercial)?.label, "יש הזמנה");
});

test("shows the latest plan status with its version", () => {
  const chip = getPlanChip({ ...EMPTY, plan: { status: "returned", version: 3 } });
  assert.equal(chip?.label, "הוחזרה לתיקון");
  assert.equal(chip?.caption, "גרסה 3");
  assert.equal(chip?.dotColor, theme.colors.error);
});

test("shows the order amount only for apartments with an order", () => {
  assert.equal(getOrderAmount(EMPTY), null);
  assert.equal(getOrderAmount(undefined), null);
  assert.equal(getOrderAmount({ ...EMPTY, hasOrder: true, orderTotal: "12345.5" }), "₪12,345.50");
  assert.equal(getOrderAmount({ ...EMPTY, orderTotal: "99.00" }), null);
});

test("merges Drive folder files into the published links without duplicates", async () => {
  const { withFolderDocuments, getFileOnlyChip } =
    await import("../src/utilities/apartment-commercial-cell.utility.ts");
  const link = (id: string) => ({ label: id, url: `https://drive.google.com/open?id=${id}` });
  const apartment = {
    id: "a",
    commercial: { ...EMPTY, documents: { plans: [], orders: [], quotations: [link("q1")] } },
  } as never;
  const merged = withFolderDocuments(apartment, {
    plans: [link("p1")],
    orders: [],
    quotations: [link("q1"), link("q2")],
  });
  const documents = (
    merged as unknown as {
      commercial: { documents: { quotations: unknown[]; plans: unknown[] } };
    }
  ).commercial.documents;
  assert.deepEqual(documents.quotations, [link("q1"), link("q2")]);
  assert.deepEqual(documents.plans, [link("p1")]);
  assert.equal(getFileOnlyChip([link("p1")])?.label, "קובץ PDF");
  assert.equal(getFileOnlyChip([]), null);
});
