import {
  isProfileDirty,
  isProfileValid,
  toProfileValues,
  toProfilePayload,
} from "../src/utilities/user-profile.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const stored = {
  userId: "u1",
  isConsultant: true,
  isPlanApprover: false,
  isQuoteApprover: false,
  signatureText: null,
  signatureImageUrl: null,
};

test("a missing profile maps to empty values", () => {
  assert.equal(toProfileValues(undefined).signatureText, "");
  assert.equal(toProfileValues(stored).isConsultant, true);
});

test("dirty check ignores surrounding whitespace", () => {
  const values = toProfileValues(stored);
  assert.equal(isProfileDirty(values, values), false);
  assert.equal(isProfileDirty({ ...values, signatureText: "  " }, values), false);
  assert.equal(isProfileDirty({ ...values, isQuoteApprover: true }, values), true);
});

test("signature image must be an https url", () => {
  const values = toProfileValues(stored);
  assert.equal(isProfileValid(values), true);
  assert.equal(isProfileValid({ ...values, signatureImageUrl: "http://x.test/a.png" }), false);
  assert.equal(isProfileValid({ ...values, signatureImageUrl: "https://x.test/a.png" }), true);
});

test("payload trims and nulls blank signature fields", () => {
  const payload = toProfilePayload({ ...toProfileValues(stored), signatureText: "  יובל  " });
  assert.equal(payload.signatureText, "יובל");
  assert.equal(payload.signatureImageUrl, null);
});
