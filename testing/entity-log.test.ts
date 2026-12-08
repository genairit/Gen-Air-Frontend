import { test } from "node:test";
import assert from "node:assert/strict";
import { toEntityTimeline, canChangeNote } from "../src/utilities/entity-log.utility.ts";

test("entity log entries keep the text, name the actor and highlight the newest", () => {
  const entries = toEntityTimeline(
    [
      {
        id: "a",
        text: "התקשרתי ללקוח",
        createdAt: "2026-12-08T10:00:00.000Z",
        actorName: "דנה",
        kind: "note",
        actorId: "u1",
      },
      {
        id: "b",
        text: "נוצר",
        createdAt: "2026-12-01T10:00:00.000Z",
        actorName: null,
        kind: "event",
        actorId: null,
      },
    ],
    "המערכת",
  );
  assert.equal(entries[0].label, "התקשרתי ללקוח");
  assert.equal(entries[0].author, "דנה");
  assert.equal(entries[0].isHighlighted, true);
  assert.equal(entries[1].author, "המערכת");
  assert.equal(entries[1].isHighlighted, false);
  assert.deepEqual(toEntityTimeline([], "x"), []);
});

test("only notes can change, by their author or a manager who may write", () => {
  const note = {
    id: "a",
    text: "x",
    createdAt: "",
    actorName: null,
    kind: "note",
    actorId: "u1",
  } as const;
  assert.equal(canChangeNote(note, "u1", false, true), true);
  assert.equal(canChangeNote(note, "u2", false, true), false);
  assert.equal(canChangeNote(note, "u2", true, true), true);
  assert.equal(canChangeNote(note, "u1", false, false), false);
  assert.equal(canChangeNote({ ...note, kind: "event" }, "u1", true, true), false);
});
