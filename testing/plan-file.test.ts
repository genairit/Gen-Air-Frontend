import { test } from "node:test";
import assert from "node:assert/strict";
import { findPlanFiles, driveFolderUrl } from "../src/utilities/plan-file.utility.ts";

const file = (name: string, modifiedTime: string | null, isFolder = false) => ({
  id: name,
  name,
  mimeType: "x",
  isFolder,
  size: null,
  webViewLink: null,
  modifiedTime,
});

test("plan files are PDFs and DWGs, newest first, folders and other files ignored", () => {
  const found = findPlanFiles([
    file("old.pdf", "2026-12-01T00:00:00Z"),
    file("new.DWG", "2026-12-05T00:00:00Z"),
    file("notes.docx", "2026-12-09T00:00:00Z"),
    file("plans.pdf", "2026-12-09T00:00:00Z", true),
  ]);
  assert.deepEqual(found, { count: 2, latest: "new.DWG" });
  assert.deepEqual(findPlanFiles([]), { count: 0, latest: null });
});

test("the folder link is a Drive folder URL", () => {
  assert.equal(driveFolderUrl("abc"), "https://drive.google.com/drive/folders/abc");
});
