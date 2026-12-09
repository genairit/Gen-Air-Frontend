import { test } from "node:test";
import assert from "node:assert/strict";
import { contactMergeLabel } from "../src/utilities/contact-merge.utility.ts";

test("merge pick label joins the details that exist", () => {
  assert.equal(
    contactMergeLabel({ name: "דנה כהן", role: "אדריכלית", phone: null, email: "d@x.co" }),
    "דנה כהן · אדריכלית · d@x.co",
  );
  assert.equal(contactMergeLabel({ name: "אחר", role: null, phone: null, email: null }), "אחר");
});
