import {
  toApartmentPayload,
  formatApartmentLighting,
  toApartmentLightingValues,
  countInvalidApartmentFields,
} from "../src/utilities/apartment.utility";

import {
  toLightingPayload,
  isProjectNameConflict,
  getLightingHeightError,
  validateConstraintField,
  hasValidProjectLighting,
} from "../src/utilities/project-constraints.utility";

import {
  PROJECT_CONSTRAINTS,
  PROJECT_CONSTRAINT_COPY,
} from "../src/constants/project-constraints.constant";

import { test } from "node:test";
import { AxiosError } from "axios";
import assert from "node:assert/strict";
import { project } from "./project-tasks.fixture";
import { isApiProject } from "../src/utilities/guards/api.guard";
import { isRecord } from "../src/utilities/guards/primitive.guard";
import { LOCAL_STORAGE_KEYS } from "../src/constants/storage.constant";
import { PAYMENT_TERMS } from "../src/constants/payment-terms.constant";
import { EMPTY_APARTMENT_FORM } from "../src/constants/apartment.constant";
import { makeValues, createMemoryStorage } from "./project-constraints.fixture";
import { toProjectFormValues, toProjectPayload } from "../src/utilities/project.utility";
import { saveProjectDraft, readProjectDraft } from "../src/utilities/project-draft.utility";

const draftUserId = "constraints-user";
const draftKey = `${LOCAL_STORAGE_KEYS.PROJECT_FORM_DRAFT}:${draftUserId}`;
const memory = createMemoryStorage();
Reflect.set(globalThis, "localStorage", memory);

test("apartment creation inherits lighting until a local override is selected", () => {
  const base = {
    ...EMPTY_APARTMENT_FORM,
    floor: "3",
    apartmentNumber: "24",
    customerId: "customer-id",
  };
  assert.equal(Object.hasOwn(toApartmentPayload(base), "hasOwnLighting"), false);
  assert.equal(countInvalidApartmentFields(base), 0);

  const overridden = {
    ...base,
    hasOwnLighting: true,
    hasGeneralLightingCeilingLowering: true,
    generalLightingCeilingLoweringHeight: "25.5",
  };
  assert.deepEqual(toApartmentPayload(overridden), {
    customerId: "customer-id",
    customerFloor: 3,
    customerApartment: "24",
    hasOwnLighting: true,
    hasGeneralLightingCeilingLowering: true,
    generalLightingCeilingLoweringHeight: 25.5,
  });
  assert.equal(countInvalidApartmentFields(overridden), 0);
  assert.equal(
    countInvalidApartmentFields({ ...overridden, generalLightingCeilingLoweringHeight: "" }),
    1,
  );
});

test("apartment lighting display preserves inherited zero and local off", () => {
  const inherited = toApartmentLightingValues({
    ...project,
    hasGeneralLightingCeilingLowering: true,
    generalLightingCeilingLoweringHeight: 0,
  });
  assert.equal(formatApartmentLighting(inherited), "0 ס״מ");
  assert.equal(
    formatApartmentLighting({
      hasGeneralLightingCeilingLowering: false,
      generalLightingCeilingLoweringHeight: "",
    }),
    "אין הנמכה כללית",
  );
});

test("new and legacy projects default lighting off with an empty input", () => {
  const empty = toProjectFormValues(null);
  const legacy = toProjectFormValues(project);
  for (const values of [empty, legacy]) {
    assert.equal(values.hasGeneralLightingCeilingLowering, false);
    assert.equal(values.generalLightingCeilingLoweringHeight, "");
  }
});

test("building notes load from the project and remain in the create or edit payload", () => {
  const notes = "תמ״א 38\nגישה דרך חדר מדרגות";
  const values = toProjectFormValues({ ...project, notes });
  const payload = toProjectPayload({ values, fieldSet: null, originalIntake: null });

  assert.equal(values.notes, notes);
  assert.equal(payload?.notes, notes);
  assert.equal(toProjectFormValues(null).notes, "");
  assert.equal(
    toProjectPayload({ values: { ...values, notes: "  " }, fieldSet: null, originalIntake: null })
      ?.notes,
    null,
  );
});

test("reading an enabled saved zero or decimal restores exact numeric text", () => {
  for (const height of [0, 25.5]) {
    const values = toProjectFormValues({
      ...project,
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: height,
    });
    assert.equal(values.hasGeneralLightingCeilingLowering, true);
    assert.equal(values.generalLightingCeilingLoweringHeight, String(height));
    assert.deepEqual(toLightingPayload(values), {
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: height,
    });
  }
});

test("enabled lowering requires a value while disabled ignores a stale height", () => {
  const values = { ...makeValues(), hasGeneralLightingCeilingLowering: true };
  assert.equal(getLightingHeightError(values), PROJECT_CONSTRAINT_COPY.HEIGHT_REQUIRED);
  const disabled = {
    ...values,
    hasGeneralLightingCeilingLowering: false,
    generalLightingCeilingLoweringHeight: "bad",
  };
  assert.equal(getLightingHeightError(disabled), "");
  assert.equal(toLightingPayload(disabled).generalLightingCeilingLoweringHeight, null);
});

test("nonnegative decimal centimeters accept zero and outer spaces without integer rounding", () => {
  for (const height of ["0", "0.125", "25.50", " 25.5 "]) {
    const values = {
      ...makeValues(),
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: height,
    };
    assert.equal(getLightingHeightError(values), "");
    assert.equal(toLightingPayload(values).generalLightingCeilingLoweringHeight, Number(height));
  }
});

test("letters, negative values, exponent syntax and nonfinite heights are rejected", () => {
  for (const height of ["x", "-1", "1e4", "25cm", "25,5", "NaN", "Infinity", "9".repeat(400)]) {
    assert.equal(
      getLightingHeightError({
        ...makeValues(),
        hasGeneralLightingCeilingLowering: true,
        generalLightingCeilingLoweringHeight: height,
      }),
      PROJECT_CONSTRAINT_COPY.HEIGHT_INVALID,
    );
  }
});

test("field feedback exposes the actual validation result", () => {
  assert.deepEqual(validateConstraintField("duplicate"), {
    isValid: false,
    errorText: "duplicate",
  });
  assert.deepEqual(validateConstraintField(""), { isValid: true, errorText: "" });
});

test("a domain-name conflict is distinguished from unrelated failures", () => {
  const error = new AxiosError("conflict");
  Reflect.set(error, "response", {
    data: { code: PROJECT_CONSTRAINTS.NAME_CONFLICT_CODE },
    status: 409,
  });
  assert.equal(isProjectNameConflict(error), true);
  const other = new AxiosError("other");
  Reflect.set(other, "response", { data: { code: "OTHER" }, status: 409 });
  for (const input of [
    other,
    new Error("network"),
    null,
    { code: PROJECT_CONSTRAINTS.NAME_CONFLICT_CODE },
  ]) {
    assert.equal(isProjectNameConflict(input), false);
  }
});

test("draft roundtrip retains lighting inputs without persisting sensitive intake", () => {
  memory.clear();
  const values = {
    ...makeValues(),
    hasGeneralLightingCeilingLowering: true,
    generalLightingCeilingLoweringHeight: "25.5",
  };
  saveProjectDraft(draftUserId, values);
  const restored = readProjectDraft(draftUserId);
  assert.equal(restored?.hasGeneralLightingCeilingLowering, true);
  assert.equal(restored?.generalLightingCeilingLoweringHeight, "25.5");
  const raw = memory.getItem(draftKey);
  assert.ok(raw);
  assert.equal(raw.includes('"customerId"'), false);
  assert.equal(raw.includes('"contact"'), false);
});

test("stored version-two drafts restore without lighting attributes or retired payment terms", () => {
  memory.clear();
  saveProjectDraft(draftUserId, makeValues());
  const raw = memory.getItem(draftKey);
  assert.ok(raw);
  const parsed: unknown = JSON.parse(raw);
  assert.ok(isRecord(parsed) && isRecord(parsed.values));
  parsed.version = 2;
  parsed.values.paymentTerms = {
    terms: PAYMENT_TERMS.OTHER,
    note: "discard this legacy payment note",
  };
  Reflect.deleteProperty(parsed.values, "hasGeneralLightingCeilingLowering");
  Reflect.deleteProperty(parsed.values, "generalLightingCeilingLoweringHeight");
  memory.setItem(draftKey, JSON.stringify(parsed));
  const restored = readProjectDraft(draftUserId);
  assert.equal(restored?.name, project.name);
  assert.equal(restored?.hasGeneralLightingCeilingLowering, false);
  assert.equal(restored?.generalLightingCeilingLoweringHeight, "");
  assert.ok(restored);
  assert.equal(Reflect.has(restored, "paymentTerms"), false);
  assert.equal(Reflect.has(restored, "paymentTermsNote"), false);
});

test("malformed lighting draft types are not trusted", () => {
  for (const changes of [
    { hasGeneralLightingCeilingLowering: "yes" },
    { generalLightingCeilingLoweringHeight: 25 },
  ]) {
    memory.clear();
    saveProjectDraft(draftUserId, makeValues());
    const raw = memory.getItem(draftKey);
    assert.ok(raw);
    const parsed: unknown = JSON.parse(raw);
    assert.ok(isRecord(parsed) && isRecord(parsed.values));
    Object.assign(parsed.values, changes);
    memory.setItem(draftKey, JSON.stringify(parsed));
    assert.equal(readProjectDraft(draftUserId), null);
  }
});

test("submission preserves case and internal spaces while trimming only the outside", () => {
  const values = {
    ...makeValues(),
    name: "  Mixed  CASE  ",
    hasGeneralLightingCeilingLowering: true,
    generalLightingCeilingLoweringHeight: "0",
  };
  const payload = toProjectPayload({ values, fieldSet: null, originalIntake: null });
  assert.equal(payload?.name, "Mixed  CASE");
  assert.equal(payload?.generalLightingCeilingLoweringHeight, 0);
});

test("invalid enabled input cannot be serialized as a misleading zero height", () => {
  for (const height of ["", "   ", "letters", "NaN", "Infinity", "-1"]) {
    const payload = toLightingPayload({
      ...makeValues(),
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: height,
    });
    assert.equal(payload.hasGeneralLightingCeilingLowering, true);
    assert.equal(payload.generalLightingCeilingLoweringHeight, null);
  }
});

test("project lighting guard accepts legacy omission and valid complete values", () => {
  assert.equal(hasValidProjectLighting({}), true);
  assert.equal(hasValidProjectLighting(project), true);
  for (const height of [0, 25.5]) {
    const enabled = {
      ...project,
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: height,
    };
    assert.equal(hasValidProjectLighting(enabled), true);
    assert.equal(isApiProject(enabled), true);
  }
  const disabled = {
    ...project,
    hasGeneralLightingCeilingLowering: false,
    generalLightingCeilingLoweringHeight: null,
  };
  assert.equal(hasValidProjectLighting(disabled), true);
  assert.equal(isApiProject(disabled), true);
});

test("project guard ignores retired payment fields", () => {
  const withoutPaymentTerms = { ...project };
  Reflect.deleteProperty(withoutPaymentTerms, "paymentTerms");
  Reflect.deleteProperty(withoutPaymentTerms, "paymentTermsNote");

  assert.equal(isApiProject(withoutPaymentTerms), true);
  assert.equal(isApiProject({ ...withoutPaymentTerms, paymentTerms: "invalid" }), true);
  assert.equal(isApiProject({ ...withoutPaymentTerms, paymentTermsNote: 42 }), true);
});

test("project lighting guard rejects partial, inconsistent and nonfinite API values", () => {
  const invalid = [
    null,
    { hasGeneralLightingCeilingLowering: true },
    { generalLightingCeilingLoweringHeight: 25 },
    { hasGeneralLightingCeilingLowering: "yes", generalLightingCeilingLoweringHeight: 25 },
    { hasGeneralLightingCeilingLowering: false, generalLightingCeilingLoweringHeight: 25 },
    { hasGeneralLightingCeilingLowering: true, generalLightingCeilingLoweringHeight: null },
    { hasGeneralLightingCeilingLowering: true, generalLightingCeilingLoweringHeight: "25" },
    { hasGeneralLightingCeilingLowering: true, generalLightingCeilingLoweringHeight: Number.NaN },
    {
      hasGeneralLightingCeilingLowering: true,
      generalLightingCeilingLoweringHeight: Number.POSITIVE_INFINITY,
    },
    { hasGeneralLightingCeilingLowering: true, generalLightingCeilingLoweringHeight: -1 },
  ];
  for (const value of invalid) {
    assert.equal(hasValidProjectLighting(value), false);
    if (value) {
      assert.equal(isApiProject({ ...project, ...value }), false);
    }
  }
});

test("TAMA switch and rules note travel in the project payload and clear when switched off", () => {
  const values = { ...makeValues(), customerId: "c1", isTama: true, tamaNotes: " חיזוק קודם " };
  const submission = {
    values,
    canHaveApartments: true,
    fieldSet: null,
    originalIntake: null,
  };
  const on = toProjectPayload(submission);
  assert.equal(on?.isTama, true);
  assert.equal(on?.tamaNotes, "חיזוק קודם");

  const off = toProjectPayload({ ...submission, values: { ...values, isTama: false } });
  assert.equal(off?.isTama, false);
  assert.equal(off?.tamaNotes, null);
  assert.equal(toProjectFormValues({ ...project, isTama: true, tamaNotes: "x" }).tamaNotes, "x");
});

test("the paid-versus-order-total meter caps at 100% and hides without an order", async () => {
  const { toPaidMeter } = await import("../src/utilities/project-meter.utility");
  assert.equal(toPaidMeter({ orderTotal: null, paidTotal: 5 }), null);
  assert.equal(toPaidMeter({ orderTotal: 0 }), null);
  assert.equal(toPaidMeter({ orderTotal: 200, paidTotal: 50 })?.percent, 25);
  assert.equal(toPaidMeter({ orderTotal: 100, paidTotal: 150 })?.percent, 100);
  assert.equal(toPaidMeter({ orderTotal: 100 })?.percent, 0);
});
