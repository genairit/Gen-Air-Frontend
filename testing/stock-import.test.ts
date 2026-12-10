import { test } from "node:test";
import assert from "node:assert/strict";
import { canConfirmStockImport } from "../src/utilities/stock.utility.ts";

test("the import can be confirmed only from a clean, non-empty preview", () => {
  assert.equal(canConfirmStockImport(null), false);
  assert.equal(canConfirmStockImport({ dryRun: true, failed: 0, total: 3 }), true);
  assert.equal(canConfirmStockImport({ dryRun: true, failed: 1, total: 3 }), false);
  assert.equal(canConfirmStockImport({ dryRun: true, failed: 0, total: 0 }), false);
  assert.equal(canConfirmStockImport({ dryRun: false, failed: 0, total: 3 }), false);
});
