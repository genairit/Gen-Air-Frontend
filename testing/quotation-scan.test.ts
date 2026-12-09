import {
  skippedScanLines,
  buildScanSections,
  initialScanChoice,
} from "../src/utilities/quotation-scan.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IScannedItem } from "../src/interfaces/quotation-scan.interface.ts";

const match = (id: string, price = "100.00") => ({
  id,
  sku: `S-${id}`,
  description: `פריט ${id}`,
  price,
  unit: "יח׳",
});
const item = (over: Partial<IScannedItem>): IScannedItem => ({
  isSection: false,
  code: "",
  description: "שורה",
  quantity: 1,
  unit: "יח'",
  price: 0,
  match: null,
  suggestion: null,
  ...over,
});
const items = [
  item({ description: "ללא כותרת", match: match("a"), price: 50, quantity: 2 }),
  item({ isSection: true, description: "סלון" }),
  item({ description: "מוצע", suggestion: match("b") }),
  item({ description: "לא ידוע" }),
  item({ description: "תואם", match: match("c", "300.00"), price: 280 }),
];

test("lines go under the old headings, lines before any heading get a default section", () => {
  const choices = items.map(initialScanChoice);
  const sections = buildScanSections(items, choices, false);
  assert.deepEqual(
    sections.map(section => [section.title, section.items.length]),
    [
      ["יובא מהצעה ישנה", 1],
      ["סלון", 1],
    ],
  );
  assert.equal(sections[0].items[0].quantity, "2");
  assert.equal(sections[0].items[0].quotedPrice, "50");
});

test("a suggestion is used only when the person accepts it", () => {
  const choices = items.map(initialScanChoice);
  assert.equal(buildScanSections(items, choices, false)[1].items.length, 1);
  choices[2] = { ...choices[2], useSuggestion: true };
  const section = buildScanSections(items, choices, false)[1];
  assert.deepEqual(
    section.items.map(line => line.catalogueItemId),
    ["b", "c"],
  );
});

test("today's price list price replaces the old price, and a missing old price falls back to it", () => {
  const choices = items.map(initialScanChoice);
  assert.equal(buildScanSections(items, choices, true)[1].items[0].quotedPrice, "300.00");
  choices[4] = { ...choices[4], price: "" };
  assert.equal(buildScanSections(items, choices, false)[1].items[0].quotedPrice, "300.00");
});

test("lines that cannot be created are reported", () => {
  const choices = items.map(initialScanChoice);
  assert.deepEqual(
    skippedScanLines(items, choices).map(line => line.description),
    ["מוצע", "לא ידוע"],
  );
});
