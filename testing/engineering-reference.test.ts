import {
  toReferenceText,
  parseReferenceText,
} from "../src/utilities/engineering-reference.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const sets = [
  { key: "tamaPriceList", data: { title: "ת", lines: [["", "x", "יח'", 5]] }, updatedAt: "" },
];

test("a stored dataset becomes indented JSON text and round-trips", () => {
  const text = toReferenceText(sets, "tamaPriceList");
  assert.ok(text.includes("\n  "));
  assert.deepEqual(parseReferenceText(text), { data: sets[0]?.data });
});

test("a missing dataset is empty text and broken JSON is reported, not thrown", () => {
  assert.equal(toReferenceText(sets, "nope"), "");
  assert.deepEqual(parseReferenceText("{oops"), { error: true });
});
