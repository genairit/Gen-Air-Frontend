import {
  toWhatsAppHref,
  toGmailComposeHref,
} from "../src/utilities/customer-quick-links.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("gmail link carries the address and a greeting, nothing without an address", () => {
  const href = toGmailComposeHref("a@b.co", "אלון");
  assert.ok(href?.startsWith("https://mail.google.com/mail/?view=cm&fs=1&to=a%40b.co"));
  assert.ok(href?.includes(encodeURIComponent("שלום אלון")));
  assert.equal(toGmailComposeHref(null, "אלון"), null);
});

test("whatsapp link uses international digits, nothing for an undialable number", () => {
  assert.equal(toWhatsAppHref("050-1234567"), "https://web.whatsapp.com/send?phone=972501234567");
  assert.equal(toWhatsAppHref("12"), null);
  assert.equal(toWhatsAppHref(null), null);
});
