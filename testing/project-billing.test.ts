import {
  isHttpsUrl,
  isProfitPct,
  toBillInput,
  isBillValid,
  formatMoney,
  toBillValues,
  isBillStatus,
  joinNonEmpty,
  isMoneyAmount,
  toEmptyBillValues,
  getDifferenceLabel,
  getMoneyAmountError,
  toDeveloperOrderInput,
  isDeveloperOrderValid,
  toBuildingDetailTiles,
  toBuildingDetailsInput,
  isBuildingDetailsValid,
  toDeveloperOrderValues,
  toBuildingDetailsValues,
  isApiProjectBillingRead,
  getBuildingDetailsErrors,
  isApiDeveloperOrdersRead,
  toEmptyDeveloperOrderValues,
  getFirstBuildingDetailsError,
} from "../src/utilities/project-billing.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const DETAILS = {
  profitPct: "10",
  paymentTerms: "עכבון",
  tenantSheetUrl: null,
  retentionTerms: null,
  insuranceTerms: null,
  tamaApartments: null,
};
const AGREED_PRICES = {
  sum: 3030339,
  apartmentCount: 57,
  difference: 269661,
  pricedApartmentCount: 54,
};

const ORDER = {
  id: "order-1",
  isMain: true,
  notes: null,
  reference: null,
  orderDate: null,
  amount: "3300000",
  projectId: "project-1",
};

test("accepts money with at most two decimals and eleven integer digits", () => {
  assert.equal(isMoneyAmount("3300000"), true);
  assert.equal(isMoneyAmount("125000.50"), true);
  assert.equal(isMoneyAmount("1.234"), false);
  assert.equal(isMoneyAmount("123456789012"), false);
  assert.equal(isMoneyAmount("-5"), false);
  assert.equal(isMoneyAmount(""), false);
});

test("formats a missing amount as not entered", () => {
  assert.equal(formatMoney(null), "לא הוזן");
  assert.match(formatMoney("3300000"), /3,300,000/);
});

test("marks the first developer order of a building as main", () => {
  assert.equal(toEmptyDeveloperOrderValues(false).isMain, true);
  assert.equal(toEmptyDeveloperOrderValues(true).isMain, false);
});

test("requires a valid amount for a developer order and trims empty text to null", () => {
  const values = { ...toEmptyDeveloperOrderValues(true), amount: " 100 ", notes: "  " };
  assert.equal(isDeveloperOrderValid(values), true);
  assert.equal(isDeveloperOrderValid({ ...values, amount: "abc" }), false);
  assert.deepEqual(toDeveloperOrderInput(values), {
    amount: "100",
    isMain: false,
    notes: null,
    reference: null,
    orderDate: null,
  });
});

test("requires bill details and valid optional amounts", () => {
  const values = { ...toEmptyBillValues(), details: "חשבון חלקי 1" };
  assert.equal(isBillValid(values), true);
  assert.equal(isBillValid({ ...values, paidAmount: "1.234" }), false);
  assert.equal(isBillValid({ ...values, details: "  " }), false);
  assert.equal(toBillInput({ ...values, paidAmount: "190290" }).paidAmount, "190290");
  assert.equal(toBillInput(values).submittedAmount, null);
});

test("validates the developer orders and billing responses", () => {
  assert.equal(
    isApiDeveloperOrdersRead({
      total: 3300000,
      orders: [ORDER],
      details: DETAILS,
      agreedPrices: AGREED_PRICES,
    }),
    true,
  );
  assert.equal(
    isApiDeveloperOrdersRead({
      total: null,
      orders: [],
      details: DETAILS,
      agreedPrices: { ...AGREED_PRICES, difference: null },
    }),
    true,
  );
  assert.equal(isApiDeveloperOrdersRead({ total: null, orders: [], details: DETAILS }), false);
  assert.equal(
    isApiDeveloperOrdersRead({
      total: "x",
      orders: [],
      details: DETAILS,
      agreedPrices: AGREED_PRICES,
    }),
    false,
  );
  assert.equal(
    isApiDeveloperOrdersRead({ total: 1, orders: [{ ...ORDER, isMain: "yes" }] }),
    false,
  );
  const summary = { paid: 0, submitted: 0, orderTotal: null, balance: null, dueNow: null };
  assert.equal(isApiProjectBillingRead({ bills: [], milestones: [], summary }), true);
  assert.equal(isApiProjectBillingRead({ bills: [], summary }), false);
  assert.equal(isApiProjectBillingRead({ bills: [{ id: "x" }], milestones: [], summary }), false);
});

test("recognises only known bill statuses", () => {
  assert.equal(isBillStatus("שולם"), true);
  assert.equal(isBillStatus("אושר"), true);
  assert.equal(isBillStatus("בוטל"), false);
  assert.equal(isBillStatus(null), false);
});

test("joins only the parts that have text", () => {
  assert.equal(joinNonEmpty(["SO1", null, "", "הערה"]), "SO1 · הערה");
  assert.equal(joinNonEmpty([null, ""]), "");
});

test("reports a money error only after a submit attempt", () => {
  const base = { amount: "1.234", isRequired: false };
  assert.equal(getMoneyAmountError({ ...base, isSubmitAttempted: false }), "");
  assert.notEqual(getMoneyAmountError({ ...base, isSubmitAttempted: true }), "");
  assert.equal(
    getMoneyAmountError({ amount: " ", isRequired: false, isSubmitAttempted: true }),
    "",
  );
  assert.notEqual(
    getMoneyAmountError({ amount: " ", isRequired: true, isSubmitAttempted: true }),
    "",
  );
});

test("round-trips an order and a bill through the form values", () => {
  assert.equal(toDeveloperOrderValues(ORDER).amount, "3300000");
  assert.equal(toDeveloperOrderValues(ORDER).isMain, true);
  const bill = {
    id: "bill-1",
    status: "שולם" as const,
    notes: null,
    paidAt: null,
    dealNo: "SH1",
    billDate: "2026-06-30",
    receiptNo: null,
    approvedAt: null,
    paidAmount: "190290",
    taxInvoiceNo: null,
    projectId: "project-1",
    details: "חשבון חלקי 1",
    submittedAmount: "249000",
  };
  assert.equal(toBillValues(bill).dealNo, "SH1");
  assert.equal(toBillInput(toBillValues(bill)).paidAmount, "190290");
  assert.equal(toBillInput(toBillValues(bill)).notes, null);
});

test("formats a numeric amount in shekels", () => {
  assert.match(formatMoney(3425000.5), /3,425,000\.5/);
});

test("accepts a profit percentage from 0 to 100 with two decimals", () => {
  assert.equal(isProfitPct("10"), true);
  assert.equal(isProfitPct("100"), true);
  assert.equal(isProfitPct("12.5"), true);
  assert.equal(isProfitPct("101"), false);
  assert.equal(isProfitPct("10.123"), false);
});

test("accepts only https links for the tenant sheet", () => {
  assert.equal(isHttpsUrl("https://docs.google.com/spreadsheets/d/1"), true);
  assert.equal(isHttpsUrl("http://example.com"), false);
  assert.equal(isHttpsUrl("not a link"), false);
});

test("validates the building developer details and trims empty text to null", () => {
  const values = toBuildingDetailsValues(DETAILS);
  assert.equal(values.profitPct, "10");
  assert.equal(isBuildingDetailsValid(values), true);
  assert.deepEqual(toBuildingDetailsInput({ ...values, paymentTerms: "  " }), {
    developerProfitPct: "10",
    tenantSheetUrl: null,
    developerPaymentTerms: null,
    developerRetentionTerms: null,
    developerInsuranceTerms: null,
    tamaApartments: null,
  });
  assert.notEqual(getBuildingDetailsErrors({ ...values, profitPct: "abc" }).profitPct, "");
  assert.notEqual(
    getBuildingDetailsErrors({ ...values, tenantSheetUrl: "ftp://x" }).tenantSheetUrl,
    "",
  );
  assert.notEqual(
    getBuildingDetailsErrors({ ...values, paymentTerms: "א".repeat(501) }).paymentTerms,
    "",
  );
  assert.notEqual(
    getBuildingDetailsErrors({ ...values, retentionTerms: "א".repeat(501) }).retentionTerms,
    "",
  );
  assert.notEqual(
    getBuildingDetailsErrors({ ...values, insuranceTerms: "א".repeat(501) }).insuranceTerms,
    "",
  );
  assert.notEqual(
    getBuildingDetailsErrors({ ...values, tenantSheetUrl: `https://x.com/${"a".repeat(2000)}` })
      .tenantSheetUrl,
    "",
  );
});

test("ignores whitespace-only details and reports the first error", () => {
  const blank = { ...toBuildingDetailsValues(DETAILS), profitPct: "  ", paymentTerms: " " };
  assert.equal(isBuildingDetailsValid(blank), true);
  assert.equal(getFirstBuildingDetailsError(blank), "");
  assert.notEqual(getFirstBuildingDetailsError({ ...blank, profitPct: "x" }), "");
});

test("builds the building detail tiles with the not-entered fallback", () => {
  const tiles = toBuildingDetailTiles({
    ...DETAILS,
    tenantSheetUrl: "https://docs.google.com/spreadsheets/d/1",
  });
  assert.equal(tiles.length, 6);
  assert.equal(tiles[0].value, "10%");
  assert.equal(tiles[2].value, "לא הוזן");
  assert.equal(tiles[5].href, "https://docs.google.com/spreadsheets/d/1");
  assert.equal(toBuildingDetailTiles({ ...DETAILS, profitPct: null })[0].value, "לא הוזן");
});

test("labels a zero or missing difference as a match", () => {
  assert.equal(getDifferenceLabel(0), getDifferenceLabel(null));
  assert.match(getDifferenceLabel(269661), /269,661/);
});

test("rejects malformed details and agreed prices in the orders read", () => {
  const base = { total: null, orders: [], details: DETAILS, agreedPrices: AGREED_PRICES };
  assert.equal(
    isApiDeveloperOrdersRead({ ...base, details: { ...DETAILS, profitPct: 10 } }),
    false,
  );
  assert.equal(
    isApiDeveloperOrdersRead({ ...base, agreedPrices: { ...AGREED_PRICES, sum: "1" } }),
    false,
  );
});
