import { test } from "node:test";
import assert from "node:assert/strict";
import { isPopupDue } from "../src/utilities/follow-up-popup.utility.ts";

test("a pop-up that was never shown is due", () => {
  assert.equal(isPopupDue(null, 1000, 60_000), true);
  assert.equal(isPopupDue(Number.NaN, 1000, 60_000), true);
});

test("a pop-up comes back only after its interval", () => {
  assert.equal(isPopupDue(1000, 1000 + 59_999, 60_000), false);
  assert.equal(isPopupDue(1000, 1000 + 60_000, 60_000), true);
});
