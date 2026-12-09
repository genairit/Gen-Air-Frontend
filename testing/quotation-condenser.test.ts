import {
  needsCondenser,
  sectionIndoorBtu,
  recommendCondenser,
} from "../src/utilities/quotation-condenser.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { ICatalogueItem, IQuotationSection } from "../src/interfaces/quotation.interface.ts";

const line = (equipmentRole: string, quantity: string, capacityBtu: number | null) => ({
  equipmentRole,
  quantity,
  capacityBtu,
});
const section = (systemType: string, items: ReturnType<typeof line>[]) =>
  ({ systemType, items }) as unknown as IQuotationSection;
const outdoor = (sku: string, capacityBtu: number | null, price = "100") =>
  ({ sku, capacityBtu, price }) as unknown as ICatalogueItem;

test("indoor load is quantity times capacity", () => {
  assert.equal(
    sectionIndoorBtu(section("VRF", [line("indoor", "2", 9000), line("indoor", "1", 12000)])),
    30000,
  );
});

test("only VRF and multi systems with indoor units and no condenser need one", () => {
  const indoor = [line("indoor", "1", 9000)];
  assert.equal(needsCondenser(section("VRF", indoor)), true);
  assert.equal(needsCondenser(section("MULTI", indoor)), true);
  assert.equal(needsCondenser(section("SINGLE", indoor)), false);
  assert.equal(needsCondenser(section("VRF", [...indoor, line("outdoor", "1", 36000)])), false);
  assert.equal(needsCondenser(section("VRF", [])), false);
});

test("the recommended condenser is the smallest that keeps the load at 120% or less", () => {
  const list = [
    outdoor("big", 60000),
    outdoor("small", 20000),
    outdoor("mid", 36000),
    outdoor("free", 30000, "0"),
  ];
  assert.equal(recommendCondenser(list, 40000)?.sku, "mid");
  assert.equal(recommendCondenser(list, 24000)?.sku, "small");
  assert.equal(recommendCondenser(list, 100000), null);
});
