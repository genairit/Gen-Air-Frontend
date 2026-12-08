import { test } from "node:test";
import assert from "node:assert/strict";
import { toEntityTimeline } from "../src/utilities/entity-log.utility.ts";

test("entity log entries keep the text, name the actor and highlight the newest", () => {
  const entries = toEntityTimeline(
    [
      { id: "a", text: "התקשרתי ללקוח", createdAt: "2026-12-08T10:00:00.000Z", actorName: "דנה" },
      { id: "b", text: "נוצר", createdAt: "2026-12-01T10:00:00.000Z", actorName: null },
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
