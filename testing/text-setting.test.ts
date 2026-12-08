import {
  readTextFields,
  readScalarText,
  cleanTextFields,
  cleanScalarText,
} from "../src/utilities/text-setting.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const fields = [
  { id: "name", label: "שם" },
  { id: "phone", label: "טלפון" },
];

test("stored fields read as text, missing or malformed ones as empty", () => {
  assert.deepEqual(readTextFields({ name: "ג'ן אייר", phone: 5 }, fields), {
    name: "ג'ן אייר",
    phone: "",
  });
  assert.deepEqual(readTextFields(null, fields), { name: "", phone: "" });
  assert.deepEqual(readTextFields("x", fields), { name: "", phone: "" });
});

test("saving keeps only known fields, trimmed", () => {
  assert.deepEqual(cleanTextFields({ name: "  א  ", phone: "1", extra: "x" }, fields), {
    name: "א",
    phone: "1",
  });
});

test("plain text values round trip and ignore non-strings", () => {
  assert.equal(readScalarText("תנאים"), "תנאים");
  assert.equal(readScalarText({}), "");
  assert.equal(cleanScalarText("  פסקה  "), "פסקה");
});
