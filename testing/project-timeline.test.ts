import {
  isActivityEntry,
  mergeNewestFirst,
  toActivityTimelineEntry,
} from "../src/utilities/project-timeline.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IProjectTimelineEntry } from "../src/interfaces/project.interface.ts";

const entry = (over: Partial<IProjectTimelineEntry>): IProjectTimelineEntry => ({
  id: "x",
  at: "2026-12-08T10:00:00Z",
  kind: "task",
  actorName: "דנה",
  subject: "הצעת מחיר לדירה",
  fromStatus: "to_do",
  toStatus: "in_progress",
  ...over,
});

test("a task change reads as old → new status in Hebrew", () => {
  const line = toActivityTimelineEntry(entry({}));
  assert.equal(line.label, "משימה הצעת מחיר לדירה: לביצוע → בעבודה");
  assert.equal(line.author, "דנה");
});

test("a quotation change uses the quotation status labels", () => {
  const line = toActivityTimelineEntry(
    entry({ kind: "quotation", subject: "2612-000001", fromStatus: "draft", toStatus: "review" }),
  );
  assert.equal(line.label, "הצעה 2612-000001: טיוטה → ממתינה לאישור");
});

test("a first status has no arrow, a note is its own text, a missing actor is the system", () => {
  assert.equal(
    toActivityTimelineEntry(entry({ fromStatus: null, toStatus: "to_do" })).label,
    "משימה הצעת מחיר לדירה: לביצוע",
  );
  const note = toActivityTimelineEntry(
    entry({
      kind: "note",
      subject: "התקשרתי ללקוח",
      actorName: null,
      fromStatus: null,
      toStatus: null,
    }),
  );
  assert.equal(note.label, "התקשרתי ללקוח");
  assert.equal(note.author, "המערכת");
});

test("stage moves are left to the stage-transition list", () => {
  assert.equal(isActivityEntry(entry({ kind: "stage" })), false);
  assert.equal(isActivityEntry(entry({ kind: "task" })), true);
});

test("merges lists newest first", () => {
  const merged = mergeNewestFirst([{ at: 1 }, { at: 5 }], [{ at: 3 }]);
  assert.deepEqual(
    merged.map(item => item.at),
    [5, 3, 1],
  );
});
