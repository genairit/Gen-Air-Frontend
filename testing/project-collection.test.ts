import {
  toMilestoneRows,
  isMilestoneValid,
  keepReachedFlags,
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
    { percent: "10", label: "מקדמה", isReached: false, triggerEvent: "manual" as const },
    { percent: "40", label: "בגמר צנרת", isReached: false, triggerEvent: "manual" as const },
    { percent: "50", label: "הפעלה", isReached: false, triggerEvent: "manual" as const },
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
  assert.equal(
    isMilestoneValid({
      percent: "12.5",
      label: "שלב",
      isReached: false,
      triggerEvent: "manual" as const,
    }),
    true,
  );
  assert.equal(
    isMilestoneValid({
      percent: "101",
      label: "שלב",
      isReached: false,
      triggerEvent: "manual" as const,
    }),
    false,
  );
  assert.equal(
    isMilestoneValid({
      percent: "10",
      label: "  ",
      isReached: false,
      triggerEvent: "manual" as const,
    }),
    false,
  );
  assert.equal(
    areMilestonesValid([
      { percent: "10", label: "א", isReached: true, triggerEvent: "manual" as const },
    ]),
    true,
  );
  assert.equal(
    areMilestonesValid(
      Array.from({ length: 21 }, () => ({
        percent: "1",
        label: "א",
        isReached: false,
        triggerEvent: "manual" as const,
      })),
    ),
    false,
  );
  assert.deepEqual(
    toMilestonePayload([
      { percent: " 10 ", label: " מקדמה ", isReached: true, triggerEvent: "manual" as const },
    ]),
    [{ percent: "10", label: "מקדמה", isReached: true, triggerEvent: "manual" as const }],
  );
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
      triggerEvent: "manual" as const,
    },
  ];
  const rows = toMilestoneRows(fromApiMilestones(api));

  assert.deepEqual(fromApiMilestones(api), [
    { percent: "10", label: "מקדמה", isReached: true, triggerEvent: "manual" as const },
  ]);
  assert.equal(rows[0].key, "milestone-0");
  assert.equal(rows[0].label, "מקדמה");
});

test("does not price an apartment number that exists twice in the building", () => {
  const twins = [apartment("t1", "7", null), apartment("t2", "7", null)];
  const [row] = toPriceImportRows("7 1000", twins);

  assert.equal(row.status, "ambiguous");
  assert.deepEqual(toAgreedPriceInputs([row]), []);
});

test("keeps the reached flags of stages with the same name when splitting the terms again", () => {
  const parsed = parseMilestonesFromTerms("10% מקדמה, 90% מסירה");
  const previous = [
    { percent: "10", label: "מקדמה", isReached: true, triggerEvent: "manual" as const },
    { percent: "90", label: "אחר", isReached: true, triggerEvent: "manual" as const },
  ];

  assert.deepEqual(
    keepReachedFlags(parsed, previous).map(milestone => milestone.isReached),
    [true, false],
  );
});

test("rounds the milestone total to two decimals", () => {
  const milestones = ["33.33", "33.33", "33.34"].map(percent => ({
    percent,
    label: "שלב",
    isReached: false,
  }));

  assert.equal(sumMilestonePercents(milestones), 100);
});
