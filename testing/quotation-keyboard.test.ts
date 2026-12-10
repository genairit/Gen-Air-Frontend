import { test } from "node:test";
import assert from "node:assert/strict";
import { nextInSequence } from "../src/utilities/quotation-keyboard.utility.ts";

test("Enter moves to the next field in order and stops at the last", () => {
  const fields = ["qty1", "price1", "qty2"];
  assert.equal(nextInSequence(fields, "qty1"), "price1");
  assert.equal(nextInSequence(fields, "price1"), "qty2");
  assert.equal(nextInSequence(fields, "qty2"), null);
  assert.equal(nextInSequence(fields, "other"), null);
});
