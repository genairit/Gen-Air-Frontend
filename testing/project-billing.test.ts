import {
  toBillInput,
  isBillValid,
  formatMoney,
  toBillValues,
  isBillStatus,
  joinNonEmpty,
  isMoneyAmount,
  toEmptyBillValues,
  getMoneyAmountError,
  toDeveloperOrderInput,
  isDeveloperOrderValid,
  toDeveloperOrderValues,
  isApiProjectBillingRead,
  isApiDeveloperOrdersRead,
  toEmptyDeveloperOrderValues,
} from "../src/utilities/project-billing.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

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
  assert.equal(isApiDeveloperOrdersRead({ total: 3300000, orders: [ORDER] }), true);
  assert.equal(isApiDeveloperOrdersRead({ total: null, orders: [] }), true);
  assert.equal(isApiDeveloperOrdersRead({ total: "x", orders: [] }), false);
  assert.equal(
    isApiDeveloperOrdersRead({ total: 1, orders: [{ ...ORDER, isMain: "yes" }] }),
    false,
  );
  const summary = { paid: 0, submitted: 0, orderTotal: null, balance: null };
  assert.equal(isApiProjectBillingRead({ bills: [], summary }), true);
  assert.equal(isApiProjectBillingRead({ bills: [{ id: "x" }], summary }), false);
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
