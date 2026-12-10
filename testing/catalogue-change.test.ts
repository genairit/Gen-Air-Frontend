import { test } from "node:test";
import assert from "node:assert/strict";
import { describeCatalogueChange } from "../src/utilities/catalogue-change.utility.ts";

const entry = (action: string, changes: Record<string, unknown>) => ({
  id: "1",
  sku: "LG-1",
  action,
  changes,
  actorName: "דנה",
  createdAt: "2026-12-17T10:00:00Z",
});

test("an edit lists each changed field with the old and new value", () => {
  assert.equal(
    describeCatalogueChange(
      entry("update", {
        price: { from: "1000.0000", to: "1200" },
        notForSale: { from: false, to: true },
      }),
    ),
    "מחיר: 1000.0000 ← 1200, לא למכירה: לא ← כן",
  );
});

test("empty values show a dash and a new item is announced", () => {
  assert.equal(
    describeCatalogueChange(entry("update", { capacityBtu: { from: null, to: 12000 } })),
    "BTU: — ← 12000",
  );
  assert.equal(describeCatalogueChange(entry("create", { price: "5" })), "נוסף פריט");
});
