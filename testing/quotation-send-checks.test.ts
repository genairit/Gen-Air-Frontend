import { test } from "node:test";
import assert from "node:assert/strict";
import type { IQuotation } from "../src/interfaces/quotation.interface.ts";
import {
  quotationSendChecks,
  quotationPaymentConfirmation,
} from "../src/utilities/quotation-send-checks.utility.ts";

const line = (equipmentRole: string, quantity = "1") => ({
  equipmentRole,
  quantity,
  quotedPrice: "10",
});
const quote = (roles: string[], pretax: string, saleType: string | null) =>
  ({
    saleType,
    totals: { pretax },
    sections: [{ items: roles.map(role => line(role)) }],
  }) as unknown as IQuotation;

test("equipment without a pipe line is flagged, a pipe line clears it", () => {
  assert.equal(quotationSendChecks(quote(["indoor", "outdoor"], "5000", "private")).length, 1);
  assert.equal(quotationSendChecks(quote(["indoor", "pipe"], "5000", "private")).length, 0);
  assert.equal(quotationSendChecks(quote(["control"], "5000", "private")).length, 0);
});

test("sale type is checked against the 100,000 pretax threshold", () => {
  assert.equal(quotationSendChecks(quote(["pipe"], "150000", "private")).length, 1);
  assert.equal(quotationSendChecks(quote(["pipe"], "150000", "large")).length, 0);
  assert.equal(quotationSendChecks(quote(["pipe"], "50000", "buildingLarge")).length, 1);
  assert.equal(quotationSendChecks(quote(["pipe"], "50000", "contractor")).length, 0);
  assert.equal(quotationSendChecks(quote(["pipe"], "50000", null)).length, 0);
});

test("a zero-quantity option line does not count as a pipe", () => {
  const q = quote(["indoor"], "5000", "private");
  q.sections[0].items.push({ equipmentRole: "pipe", quantity: "0", quotedPrice: "10" } as never);
  assert.equal(quotationSendChecks(q).length, 1);
});

test("an apartment quote without any credit is flagged", () => {
  const plain = quote(["pipe"], "5000", null);
  assert.equal(quotationSendChecks(plain, { isApartment: true }).length, 1);
  assert.equal(quotationSendChecks(plain).length, 0);
  const credited = {
    ...plain,
    sections: [{ items: [line("pipe"), { ...line("none", "-1"), sku: "X" }] }],
  } as unknown as IQuotation;
  assert.equal(quotationSendChecks(credited, { isApartment: true }).length, 0);
});

test("a need written in the project notes must have a line in the quote", () => {
  const plain = {
    ...quote(["pipe"], "5000", null),
    notes: "",
  } as unknown as IQuotation;
  assert.equal(quotationSendChecks(plain, { projectNotes: "צריך מנוף לגג" }).length, 1);
  assert.equal(quotationSendChecks(plain, { projectNotes: "ללא" }).length, 0);
  const covered = {
    ...plain,
    sections: [{ items: [{ ...line("pipe"), description: "שירות מנוף" }] }],
  } as unknown as IQuotation;
  assert.equal(quotationSendChecks(covered, { projectNotes: "צריך מנוף לגג" }).length, 0);
});

test("a building with an עומ״ר device needs a ממ״ד line when the quote has equipment", () => {
  const withEquipment = quote(["indoor", "pipe"], "5000", null);
  const answer = 'עומ"ר';
  assert.equal(quotationSendChecks(withEquipment, { mamadAnswer: answer }).length, 1);
  assert.equal(quotationSendChecks(withEquipment, { mamadAnswer: "" }).length, 0);
  const withMamad = {
    ...withEquipment,
    sections: [
      {
        items: [
          ...(withEquipment.sections[0].items as object[]),
          { ...line("none"), description: 'התקנת ממ"ד' },
        ],
      },
    ],
  } as unknown as IQuotation;
  assert.equal(quotationSendChecks(withMamad, { mamadAnswer: answer }).length, 0);
});

test("the payment confirmation shows the amounts and the sale type", () => {
  const lines = quotationPaymentConfirmation({
    saleType: "contractor",
    totals: { pretax: "1000", total: "1180" },
  } as unknown as IQuotation);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /לפני מע״מ/);
  assert.match(lines[1], /קבלן/);
  assert.match(
    quotationPaymentConfirmation({
      saleType: null,
      totals: { pretax: "1", total: "1" },
    } as unknown as IQuotation)[1],
    /לא נבחר/,
  );
});
