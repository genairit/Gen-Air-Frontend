import { test } from "node:test";
import assert from "node:assert/strict";
import { getMissingClientDetails } from "../src/utilities/customer-contact.utility.ts";

test("a client lacks the tax id and the primary contact's phone and email", () => {
  assert.deepEqual(getMissingClientDetails({ taxId: "", primaryContact: null }), [
    "ח.פ / ת.ז",
    "טלפון",
    "מייל",
  ]);
  assert.deepEqual(
    getMissingClientDetails({ taxId: "515", primaryContact: { phone: "050", email: null } }),
    ["מייל"],
  );
  assert.deepEqual(
    getMissingClientDetails({ taxId: "515", primaryContact: { phone: "050", email: "a@b.c" } }),
    [],
  );
});
