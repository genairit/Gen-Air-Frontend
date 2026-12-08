import {
  toApartmentEditValues,
  toApartmentEditChanges,
} from "../src/utilities/apartment-edit.utility.ts";

import {
  isApartmentOwnership,
  formatApartmentAmount,
  formatApartmentBuilding,
  isApartmentAmountInvalid,
  formatApartmentOwnership,
} from "../src/utilities/apartment-commercial.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import { project } from "./project-tasks.fixture.ts";
import { isApiProject } from "../src/utilities/guards/api.guard.ts";
import { APARTMENT_OWNERSHIP } from "../src/constants/apartment-commercial.constant.ts";

const apartment = {
  ...project,
  parentProjectId: "building-1",
  customerApartment: "7",
  customerFloor: 3,
};

test("treats renter as a valid occupant type with its own label", () => {
  assert.equal(isApartmentOwnership(APARTMENT_OWNERSHIP.RENTER), true);
  assert.equal(isApartmentOwnership("tenant"), false);
  assert.equal(formatApartmentOwnership(APARTMENT_OWNERSHIP.RENTER), "השכרה");
});

test("formats the agreed price and the building letter", () => {
  assert.equal(formatApartmentAmount("48933"), "48933 ₪");
  assert.equal(formatApartmentAmount(null), "לא הוזן");
  assert.equal(formatApartmentBuilding("A"), "A");
  assert.equal(formatApartmentBuilding(null), "לא הוגדר");
});

test("rejects only non-empty amounts that are not money", () => {
  assert.equal(isApartmentAmountInvalid(""), false);
  assert.equal(isApartmentAmountInvalid("  "), false);
  assert.equal(isApartmentAmountInvalid("48933.50"), false);
  assert.equal(isApartmentAmountInvalid("48,933"), true);
});

test("sends the agreed price and building only when they changed", () => {
  const original = toApartmentEditValues({
    ...apartment,
    customerBuilding: "A",
    developerAgreedPrice: "48933",
  });

  assert.equal(original.customerBuilding, "A");
  assert.equal(original.developerAgreedPrice, "48933");
  assert.deepEqual(
    toApartmentEditChanges(
      { ...apartment, customerBuilding: "A", developerAgreedPrice: "48933" },
      original,
    ),
    {},
  );

  const changes = toApartmentEditChanges(apartment, {
    ...toApartmentEditValues(apartment),
    customerBuilding: "B",
    developerAgreedPrice: " 51000 ",
  });

  assert.equal(changes.customerBuilding, "B");
  assert.equal(changes.developerAgreedPrice, "51000");
});

test("a unit status is sent only when it changed, and clearing it sends null", () => {
  const values = toApartmentEditValues({ ...apartment, unitStatus: "בטיפול" });
  assert.equal(values.unitStatus, "בטיפול");
  assert.equal(
    "unitStatus" in toApartmentEditChanges({ ...apartment, unitStatus: "בטיפול" }, values),
    false,
  );
  assert.equal(
    toApartmentEditChanges(
      { ...apartment, unitStatus: "בטיפול" },
      { ...values, unitStatus: "מאושר – שדרוג" },
    ).unitStatus,
    "מאושר – שדרוג",
  );
  assert.equal(
    toApartmentEditChanges({ ...apartment, unitStatus: "בטיפול" }, { ...values, unitStatus: "" })
      .unitStatus,
    null,
  );
});

test("accepts an apartment with a valid agreed price and rejects an invalid one", () => {
  assert.equal(isApiProject({ ...apartment, developerAgreedPrice: "48933" }), true);
  assert.equal(isApiProject({ ...apartment, developerAgreedPrice: null }), true);
  assert.equal(isApiProject({ ...apartment, developerAgreedPrice: "abc" }), false);
});
