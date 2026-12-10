import {
  sortCaseItems,
  isItemOverdue,
  describeItemMeta,
} from "../src/utilities/case-item.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

const item = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  text: id,
  done: false,
  ...extra,
});

test("open items come first, ordered by due date with undated last", () => {
  const sorted = sortCaseItems([
    item("done", { done: true, due: "2026-01-01" }),
    item("none"),
    item("late", { due: "2026-12-20" }),
    item("soon", { due: "2026-12-01" }),
  ]);
  assert.deepEqual(
    sorted.map(entry => entry.id),
    ["soon", "late", "none", "done"],
  );
});

test("an item is overdue only while open and due today or earlier", () => {
  assert.equal(isItemOverdue(item("a", { due: "2026-12-08" }), "2026-12-08"), true);
  assert.equal(isItemOverdue(item("a", { due: "2026-12-09" }), "2026-12-08"), false);
  assert.equal(isItemOverdue(item("a", { due: "2026-12-01", done: true }), "2026-12-08"), false);
  assert.equal(isItemOverdue(item("a"), "2026-12-08"), false);
});

test("meta shows the stage (not the general default) and the due date", () => {
  assert.equal(
    describeItemMeta(item("a", { stage: "גבייה", due: "2026-12-20" })),
    "גבייה · 2026-12-20",
  );
  assert.equal(describeItemMeta(item("a", { stage: "כללי" })), "");
  assert.equal(describeItemMeta(item("a", { due: "2026-12-20" })), "2026-12-20");
});

test("a ticked item shows when and by whom it was done", () => {
  assert.equal(
    describeItemMeta({ id: "1", text: "א", done: true, doneAt: "2026-12-10", doneBy: "דנה" }),
    "בוצע 2026-12-10 · דנה",
  );
  assert.equal(describeItemMeta({ id: "2", text: "ב", done: false, doneAt: "2026-12-10" }), "");
});
