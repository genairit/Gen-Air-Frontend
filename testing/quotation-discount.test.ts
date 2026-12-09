import {
  targetFromDiscountAmount,
  discountAmountFromTarget,
} from "../src/utilities/quotation-discount.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("a shekel discount becomes the exact final pre-VAT amount", () => {
  assert.equal(targetFromDiscountAmount("12345.67", "345.67"), "12000.00");
  assert.equal(targetFromDiscountAmount("0.30", "0.10"), "0.20");
});

test("an empty, invalid or negative discount clears the target", () => {
  assert.equal(targetFromDiscountAmount("1000.00", ""), null);
  assert.equal(targetFromDiscountAmount("1000.00", "abc"), null);
  assert.equal(targetFromDiscountAmount("1000.00", "-5"), null);
});

test("a discount larger than the lines floors the price at zero", () => {
  assert.equal(targetFromDiscountAmount("1000.00", "1500"), "0.00");
});

test("the amount field shows the discount a target implies", () => {
  assert.equal(discountAmountFromTarget("1000.00", "850.50"), "149.50");
  assert.equal(discountAmountFromTarget("1000.00", null), "");
  assert.equal(discountAmountFromTarget("1000.00", "1200.00"), "0.00");
});
