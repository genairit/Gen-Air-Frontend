import {
  isSearchable,
  joinSubtitle,
  moveActiveIndex,
  flattenSections,
  buildSearchSections,
  normalizeSearchQuery,
  type IGlobalSearchResult,
} from "../src/utilities/global-search.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const make = (group: IGlobalSearchResult["group"], id: string): IGlobalSearchResult => ({
  id,
  group,
  title: id,
  subtitle: "",
  to: `/${id}`,
});

test("needs at least two characters after trimming", () => {
  assert.equal(isSearchable(" a "), false);
  assert.equal(isSearchable("אב"), true);
  assert.equal(normalizeSearchQuery("  דני   כהן "), "דני כהן");
});

test("orders groups, dedupes ids and caps each group at six", () => {
  const input = [
    ...Array.from({ length: 9 }, (_, i) => make("catalogue", `c${i}`)),
    make("customers", "k1"),
    make("customers", "k1"),
    make("projects", "p1"),
  ];
  const sections = buildSearchSections(input);

  assert.deepEqual(
    sections.map(section => section.group),
    ["customers", "projects", "catalogue"],
  );
  assert.equal(sections[0]?.results.length, 1);
  assert.equal(sections[2]?.results.length, 6);
});

test("never returns more than thirty results in total", () => {
  const groups = [
    "customers",
    "contacts",
    "projects",
    "apartments",
    "quotations",
    "catalogue",
  ] as const;
  const input = groups.flatMap(group =>
    Array.from({ length: 8 }, (_, i) => make(group, `${group}${i}`)),
  );

  assert.equal(flattenSections(buildSearchSections(input)).length, 30);
});

test("joins only the non-empty subtitle parts", () => {
  assert.equal(joinSubtitle(["a", null, " ", "b"]), "a · b");
});

test("wraps the active index in both directions", () => {
  assert.equal(moveActiveIndex(-1, 1, 3), 0);
  assert.equal(moveActiveIndex(2, 1, 3), 0);
  assert.equal(moveActiveIndex(0, -1, 3), 2);
  assert.equal(moveActiveIndex(0, 1, 0), -1);
});

test("the apartments group sits between projects and quotations", () => {
  const sections = buildSearchSections([
    make("quotations", "q1"),
    make("apartments", "a1"),
    make("projects", "p1"),
  ]);
  assert.deepEqual(
    sections.map(section => section.group),
    ["projects", "apartments", "quotations"],
  );
});
