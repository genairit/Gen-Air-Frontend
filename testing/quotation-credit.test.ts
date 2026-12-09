import { test } from "node:test";
import assert from "node:assert/strict";
import { isQuotationLine } from "../src/utilities/guards/quotation.guard.ts";
import { quotationDraftTotals } from "../src/utilities/quotation-document.utility.ts";
import type { IQuotation, ICatalogueItem } from "../src/interfaces/quotation.interface.ts";
import {
  hasDeveloperCredit,
  withDeveloperCredit,
} from "../src/utilities/quotation-credit.utility.ts";

const refund = {
  id: "cat-refund",
  sku: "REFUND",
  description: "זיכוי יזם",
  unit: "יח׳",
  price: "0",
  equipmentRole: "other",
  equipmentTypes: [],
  capacityBtu: null,
  includesRemote: false,
  includesThermostat: false,
} as unknown as ICatalogueItem;

const line = (id: string, sku: string, price: string) => ({
  id,
  sku,
  quotedPrice: price,
  quantity: "1",
  description: sku,
  unit: "יח׳",
  location: "",
  catalogueItemId: "c",
  parentItemId: null,
  circuit: null,
  equipmentType: null,
  controlKind: null,
  equipmentRole: "other",
  capacityBtu: null,
  requestedCapacityBtu: null,
  includesRemote: false,
  includesThermostat: false,
});

const quote = (sections: object[]) =>
  ({
    sections,
    discountPercent: "0",
    targetPretaxAmount: null,
    vatRate: "18",
  }) as unknown as IQuotation;

test("the credit goes first in the General section and reduces the totals", () => {
  const general = {
    id: "g",
    title: "כללי",
    brand: null,
    systemType: "GEN",
    items: [line("a", "X", "1000")],
  };
  const withCredit = withDeveloperCredit(quote([general]), refund, "300");
  assert.equal(withCredit.sections[0].items[0].sku, "REFUND");
  assert.equal(withCredit.sections[0].items[0].quotedPrice, "-300");
  assert.equal(quotationDraftTotals(withCredit).pretax, "700.00");
  assert.equal(hasDeveloperCredit(withCredit), true);
});

test("applying the credit again replaces it instead of stacking", () => {
  const general = { id: "g", title: "כללי", brand: null, systemType: "GEN", items: [] };
  const once = withDeveloperCredit(quote([general]), refund, "300");
  const twice = withDeveloperCredit(once, refund, "500");
  const credits = twice.sections
    .flatMap(section => section.items)
    .filter(item => item.sku === "REFUND");
  assert.equal(credits.length, 1);
  assert.equal(credits[0].quotedPrice, "-500");
});

test("a General section is created when the quote has none", () => {
  const vrf = { id: "v", title: "VRF", brand: "LG", systemType: "VRF", items: [] };
  const result = withDeveloperCredit(quote([vrf]), refund, "100");
  assert.equal(result.sections.length, 2);
  assert.equal(result.sections[0].systemType, "GEN");
});

test("only the credit line may have a negative price", () => {
  assert.equal(isQuotationLine(line("a", "REFUND", "-300")), true);
  assert.equal(isQuotationLine(line("a", "X", "-300")), false);
});
