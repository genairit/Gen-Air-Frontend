import { test } from "node:test";
import assert from "node:assert/strict";
import { filterTrash } from "../src/utilities/trash.utility.ts";
import type { ITrashEntry } from "../src/interfaces/trash.interface.ts";

const entry = (over: Partial<ITrashEntry>): ITrashEntry => ({
  id: "1",
  kind: "customer",
  title: "אלון בנייה",
  deletedAt: "2026-12-01T10:00:00Z",
  ...over,
});

test("search matches the title or the kind label", () => {
  const entries = [entry({}), entry({ id: "2", kind: "task", title: "לשלוח הצעה" })];
  assert.equal(filterTrash(entries, "אלון").length, 1);
  assert.equal(filterTrash(entries, "משימה").length, 1);
  assert.equal(filterTrash(entries, "  ").length, 2);
});

test("contacts and BOQ estimates are found by their kind label", () => {
  const entries = [
    entry({ id: "3", kind: "contact", title: "יוסי כהן" }),
    entry({ id: "4", kind: "boq", title: "כתב א" }),
  ];
  assert.equal(filterTrash(entries, "איש קשר").length, 1);
  assert.equal(filterTrash(entries, "כתב כמויות").length, 1);
});
