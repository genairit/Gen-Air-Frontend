import { test } from "node:test";
import assert from "node:assert/strict";
import { isOptionLine } from "../src/utilities/quotation-document.utility.ts";
import { markAddedWords } from "../src/utilities/quotation-description.utility.ts";

const catalogue = "מזגן עילי 12000 BTU חסכוני";

const boldOf = (segments: ReturnType<typeof markAddedWords>) =>
  (segments ?? [])
    .filter(segment => segment.added)
    .map(segment => segment.text)
    .join("");

test("words added to the catalogue text are marked, the catalogue words are not", () => {
  const segments = markAddedWords(catalogue, "מזגן עילי 12000 BTU חסכוני בצבע שחור", "A1");
  assert.equal(boldOf(segments), "בצבע שחור");
  assert.equal(
    (segments ?? []).map(segment => segment.text).join(""),
    "מזגן עילי 12000 BTU חסכוני בצבע שחור",
  );
});

test("nothing is marked when the wording is unchanged or the catalogue text was replaced", () => {
  assert.equal(markAddedWords(catalogue, catalogue, "A1"), null);
  assert.equal(markAddedWords(catalogue, "משהו אחר לגמרי שהוקלד ידנית", "A1"), null);
});

test("punctuation and case do not count as a change", () => {
  assert.equal(markAddedWords("Mini, Split (12000)", "mini split 12000", "A1"), null);
});

test("the generic 000 item and a missing catalogue text are never marked", () => {
  assert.equal(markAddedWords(catalogue, "מזגן עילי 12000 BTU חסכוני נוסף", "000"), null);
  assert.equal(markAddedWords(undefined, "טקסט", "A1"), null);
});

test("a repeated catalogue word consumes one catalogue occurrence at a time", () => {
  const segments = markAddedWords("צינור נחושת צינור", "צינור נחושת צינור צינור", "A1");
  assert.equal(boldOf(segments), "צינור");
});

test("an option line has quantity 0 and a price", () => {
  assert.equal(isOptionLine({ quantity: "0", quotedPrice: "150" }), true);
  assert.equal(isOptionLine({ quantity: "0.0000", quotedPrice: "150" }), true);
  assert.equal(isOptionLine({ quantity: "", quotedPrice: "150" }), false);
  assert.equal(isOptionLine({ quantity: "1", quotedPrice: "150" }), false);
  assert.equal(isOptionLine({ quantity: "0", quotedPrice: "0" }), false);
});
