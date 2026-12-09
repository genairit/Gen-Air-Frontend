import {
  withType,
  newBoqType,
  withoutType,
  ventChoices,
  emptyBoqData,
  toNumberOrZero,
  toggleOpenPrice,
  withProjectPrice,
  equipmentChoices,
  stepAfterQuestions,
  canMarkAnswersApplied,
} from "../src/utilities/boq-estimate.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IBoqPriceItem } from "../src/interfaces/boq-estimate.interface.ts";

const price = (code: string, category: string): IBoqPriceItem => ({
  code,
  category,
  price: 1,
  unit: "יח'",
  description: code,
});

const PRICES = [
  price("MC-30000", "ציוד"),
  price("WA-9600", "ציוד"),
  price("IN-MC", "התקנה"),
  price("FN-250", "אוורור"),
  price("RC-01", "ציוד"),
];

test("a new estimate starts with one editable type", () => {
  const data = emptyBoqData();
  assert.equal(data.types.length, 1);
  assert.equal(data.types[0].system, "mc");
  assert.notEqual(newBoqType().id, newBoqType().id);
});

test("types are patched and removed by id without touching the others", () => {
  const first = newBoqType();
  const second = newBoqType("wa");
  const data = { types: [first, second] };
  const patched = withType(data, second.id, { name: "דירה 2", count: 3 });
  assert.equal(patched.types[0].name, "");
  assert.equal(patched.types[1].name, "דירה 2");
  assert.equal(patched.types[1].count, 3);
  assert.deepEqual(
    withoutType(patched, first.id).types.map(type => type.id),
    [second.id],
  );
});

test("project prices are set and cleared, and open-price codes stay unique", () => {
  const base = emptyBoqData();
  const set = withProjectPrice(base, "IN-PI", "175");
  assert.equal(set.projPrices?.["IN-PI"], "175");
  assert.deepEqual(withProjectPrice(set, "IN-PI", "  ").projPrices, {});
  const open = toggleOpenPrice(toggleOpenPrice(base, "X", true), "X", true);
  assert.deepEqual(open.openPrice, ["X"]);
  assert.deepEqual(toggleOpenPrice(open, "X", false).openPrice, []);
});

test("unit pickers follow the system and the ventilation category", () => {
  assert.deepEqual(
    equipmentChoices(PRICES, "mc").map(item => item.code),
    ["MC-30000"],
  );
  assert.deepEqual(
    equipmentChoices(PRICES, "wa").map(item => item.code),
    ["WA-9600"],
  );
  assert.deepEqual(
    equipmentChoices(PRICES, "vrf").map(item => item.code),
    ["MC-30000", "WA-9600", "RC-01"],
  );
  assert.deepEqual(
    ventChoices(PRICES).map(item => item.code),
    ["FN-250"],
  );
});

test("typed numbers become positive numbers or zero", () => {
  assert.equal(toNumberOrZero("12.5"), 12.5);
  assert.equal(toNumberOrZero("-3"), 0);
  assert.equal(toNumberOrZero("abc"), 0);
  assert.equal(toNumberOrZero(""), 0);
});

test("permanent rules carry over once, answers kept", async () => {
  const { permanentRules } = await import("../src/utilities/boq-estimate.utility.ts");
  const estimate = (questions: unknown[]) => ({ data: { types: [], questions } }) as never;
  const rules = permanentRules([
    estimate([
      { id: "a", title: "גובה תקרה", answer: "2.6", permanent: true },
      { id: "b", title: "זמני", answer: "x" },
    ]),
    estimate([{ id: "c", title: "גובה תקרה", answer: "2.7", permanent: true }]),
  ]);
  assert.equal(rules.length, 1);
  assert.equal(rules[0]?.answer, "2.6");
  assert.notEqual(rules[0]?.id, "a");
});

test("answering a question moves a file before step 4 to step 4", () => {
  const before = [{ id: "a", title: "ש" }];
  const after = [{ id: "a", title: "ש", answer: "כן" }];
  assert.equal(stepAfterQuestions(1, before, after), 4);
  assert.equal(stepAfterQuestions(6, before, after), 6);
  assert.equal(stepAfterQuestions(1, after, after), 1);
  assert.equal(stepAfterQuestions(undefined, before, after), 4);
});

test("the answers-applied button shows only when every question is answered before step 5", () => {
  const done = [{ id: "a", title: "ש", answer: "כן" }];
  assert.equal(canMarkAnswersApplied(4, done), true);
  assert.equal(canMarkAnswersApplied(5, done), false);
  assert.equal(canMarkAnswersApplied(4, [{ id: "a", title: "ש" }]), false);
  assert.equal(canMarkAnswersApplied(4, []), false);
});
