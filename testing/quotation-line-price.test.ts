import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isStandardCredit,
  quotationLineUnitPrice,
} from "../src/utilities/quotation-line-price.utility.ts";

const line = (quotedPrice: string, quantity = "1", extra: object = {}) => ({
  quotedPrice,
  quantity,
  ...extra,
});

test("without a developer the price is as entered", () => {
  assert.equal(quotationLineUnitPrice(line("900"), "0"), "900");
});

test("the developer gross-up leaves the developer exactly X% of the final price", () => {
  assert.equal(quotationLineUnitPrice(line("900"), "10"), "1000");
  assert.equal(quotationLineUnitPrice(line("100"), "10"), "111.11");
});

test("a pipe is fixed at 150 only with a developer", () => {
  const pipe = line("90", "1", { equipmentRole: "pipe" });
  assert.equal(quotationLineUnitPrice(pipe, "10"), "150");
  assert.equal(quotationLineUnitPrice(pipe, "0"), "90");
});

test("a negative quantity is half price with no developer share", () => {
  const credit = line("400", "-1");
  assert.equal(isStandardCredit(credit), true);
  assert.equal(quotationLineUnitPrice(credit, "10"), "200");
});

test("the developer credit item and negative prices are left alone", () => {
  assert.equal(quotationLineUnitPrice(line("-500", "1", { sku: "REFUND" }), "10"), "-500");
  assert.equal(quotationLineUnitPrice(line("-5"), "10"), "-5");
});
