import { test } from "node:test";
import assert from "node:assert/strict";
import type { IPurchasingFolders } from "../src/interfaces/purchasing.interface.ts";
import { filterPurchasing, purchasingCountLabel } from "../src/utilities/purchasing.utility.ts";

const item = (over: Partial<IPurchasingFolders>): IPurchasingFolders => ({
  projectId: "1",
  projectName: "מגדלי הים",
  customerName: "אלון בנייה",
  phase: "execution",
  purchaseOrdersUrl: "https://drive/1",
  equipmentOrdersUrl: null,
  ...over,
});

test("search matches project or client name", () => {
  const items = [item({}), item({ projectId: "2", projectName: "וילה", customerName: "דנה" })];
  assert.equal(filterPurchasing(items, "הים").length, 1);
  assert.equal(filterPurchasing(items, "דנה").length, 1);
  assert.equal(filterPurchasing(items, " ").length, 2);
  assert.equal(filterPurchasing([item({ customerName: null })], "אלון").length, 0);
});

test("count label states how many projects have a purchasing folder", () => {
  assert.equal(purchasingCountLabel(3), "3 פרויקטים עם תיקיית רכש בדרייב");
});
