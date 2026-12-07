import {
  toMilestoneRows,
  isMilestoneValid,
  fromApiMilestones,
  toPriceImportRows,
  areMilestonesValid,
  toMilestonePayload,
  toAgreedPriceInputs,
  sumMilestonePercents,
  parseMilestonesFromTerms,
  isMilestoneTotalComplete,
} from "../src/utilities/project-collection.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import { project } from "./project-tasks.fixture.ts";

const apartment = (id: string, customerApartment: string, developerAgreedPrice: string | null) => ({
  ...project,
  id,
  customerApartment,
  developerAgreedPrice,
});
const APARTMENTS = [
  apartment("a1", "A-1", null),
  apartment("a2", "A-2", "44081"),
  apartment("a3", "A-3", "44897"),
];

test("matches pasted lines to apartments and marks what will change", () => {
  const rows = toPriceImportRows(
    "A-1\t48,933\nA-2 44081\nA-3, 50000 ₪\nB-9 1000\nbad line",
    APARTMENTS,
  );

  assert.deepEqual(
    rows.map(row => row.status),
    ["matched", "unchanged", "matched", "unknown", "invalid"],
  );
  assert.deepEqual(toAgreedPriceInputs(rows), [
    { apartmentId: "a1", price: "48933" },
    { apartmentId: "a3", price: "50000" },
  ]);
});

test("ignores letter case and spaces in the apartment key and flags repeats", () => {
  const rows = toPriceImportRows("a-1 100\nA - 1 200", APARTMENTS);

  assert.equal(rows[0].status, "matched");
  assert.equal(rows[1].status, "duplicate");
  assert.equal(toAgreedPriceInputs(rows).length, 1);
});

test("rejects prices that are not money", () => {
  const rows = toPriceImportRows("A-1 12.345\nA-2 -5", APARTMENTS);

  assert.deepEqual(
    rows.map(row => row.status),
    ["invalid", "invalid"],
  );
  assert.deepEqual(toAgreedPriceInputs(rows), []);
});

test("splits payment terms into milestones with their percentages", () => {
  const milestones = parseMilestonesFromTerms("10% מקדמה, 40% בגמר צנרת\nהפעלה 50%; ללא אחוז");

  assert.deepEqual(milestones, [
    { percent: "10", label: "מקדמה", isReached: false },
    { percent: "40", label: "בגמר צנרת", isReached: false },
    { percent: "50", label: "הפעלה", isReached: false },
  ]);
  assert.equal(isMilestoneTotalComplete(milestones), true);
});

test("reports milestone totals that are not 100", () => {
  const milestones = parseMilestonesFromTerms("10% מקדמה, 40% בגמר");

  assert.equal(sumMilestonePercents(milestones), 50);
  assert.equal(isMilestoneTotalComplete(milestones), false);
  assert.equal(isMilestoneTotalComplete([]), true);
});

test("validates milestones and trims them for saving", () => {
  assert.equal(isMilestoneValid({ percent: "12.5", label: "שלב", isReached: false }), true);
  assert.equal(isMilestoneValid({ percent: "101", label: "שלב", isReached: false }), false);
  assert.equal(isMilestoneValid({ percent: "10", label: "  ", isReached: false }), false);
  assert.equal(areMilestonesValid([{ percent: "10", label: "א", isReached: true }]), true);
  assert.equal(
    areMilestonesValid(
      Array.from({ length: 21 }, () => ({ percent: "1", label: "א", isReached: false })),
    ),
    false,
  );
  assert.deepEqual(toMilestonePayload([{ percent: " 10 ", label: " מקדמה ", isReached: true }]), [
    { percent: "10", label: "מקדמה", isReached: true },
  ]);
});

test("round-trips api milestones through form rows", () => {
  const api = [
    {
      id: "m1",
      projectId: "p",
      position: 1,
      percent: "10",
      label: "מקדמה",
      isReached: true,
      amount: 330000,
    },
  ];
  const rows = toMilestoneRows(fromApiMilestones(api));

  assert.deepEqual(fromApiMilestones(api), [{ percent: "10", label: "מקדמה", isReached: true }]);
  assert.equal(rows[0].key, "milestone-0");
  assert.equal(rows[0].label, "מקדמה");
});
