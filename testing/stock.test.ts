import { test } from "node:test";
import assert from "node:assert/strict";
import type { IStockItem } from "../src/interfaces/stock.interface.ts";
import { filterStock, formatStockQuantity } from "../src/utilities/stock.utility.ts";

const item = (over: Partial<IStockItem>): IStockItem => ({
  id: "1",
  code: "PIPE-12",
  description: "צינור נחושת 1/2",
  quantity: "12.000",
  unit: "מטר",
  location: "מדף A3",
  notes: "",
  ...over,
});

test("search matches code, description and location, ignoring case", () => {
  const items = [
    item({}),
    item({ id: "2", code: "KIT-1", description: "ערכת התקנה", location: "מדף B1" }),
  ];
  assert.equal(filterStock(items, "pipe").length, 1);
  assert.equal(filterStock(items, "ערכת").length, 1);
  assert.equal(filterStock(items, "b1").length, 1);
  assert.equal(filterStock(items, "  ").length, 2);
  assert.equal(filterStock(items, "zzz").length, 0);
});

test("quantity drops trailing zeros and is empty when unknown", () => {
  assert.equal(formatStockQuantity("12.000"), "12");
  assert.equal(formatStockQuantity("2.500"), "2.5");
  assert.equal(formatStockQuantity(null), "");
  assert.equal(formatStockQuantity(""), "");
});
