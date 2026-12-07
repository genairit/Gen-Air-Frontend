import {
  isSaleType,
  saleTypeLabel,
  SALE_TYPE_VALUES,
  SALE_TYPE_OPTIONS,
} from "../src/constants/sale-type.constant.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("offers the prototype's eleven sale types", () => {
  assert.equal(SALE_TYPE_VALUES.length, 11);
  assert.equal(SALE_TYPE_OPTIONS.length, 11);
});

test("accepts only known sale types", () => {
  assert.equal(isSaleType("buildingLarge"), true);
  assert.equal(isSaleType("wholesale"), false);
  assert.equal(isSaleType(null), false);
});

test("labels with the short payment summary when there is one", () => {
  assert.equal(saleTypeLabel("contractor"), "קבלן: 30-60-10 · שוטף+60");
  assert.equal(saleTypeLabel("commercial"), "מסחרי / ציבורי (שוטף + 30)");
});
