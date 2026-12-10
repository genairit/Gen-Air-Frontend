import { test } from "node:test";
import assert from "node:assert/strict";
import type { IPlanFile } from "../src/interfaces/engineering-drawing.interface.ts";
import { filesChangedSince, missingForExecution } from "../src/utilities/plan-files.utility.ts";

const file = (id: string, modified = ""): IPlanFile => ({
  id,
  title: `${id}.x`,
  url: "u",
  folder: "f",
  modified,
  at: "",
  by: "",
  ver: 1,
});

test("a plan needs DWG and ZIP before it goes to execution", () => {
  assert.deepEqual(missingForExecution({}), ["DWG", "ZIP"]);
  assert.deepEqual(missingForExecution({ dwg: file("a") }), ["ZIP"]);
  assert.deepEqual(missingForExecution({ dwg: file("a"), zip: file("b") }), []);
});

test("files changed since the client saw them: another file or a newer modification", () => {
  const snap = { pdf: { id: "p", title: "p.pdf", modified: "2026-12-01" } };
  assert.equal(filesChangedSince({ pdf: file("p", "2026-12-01") }, snap), false);
  assert.equal(filesChangedSince({ pdf: file("p", "2026-12-02") }, snap), true);
  assert.equal(filesChangedSince({ pdf: file("q", "2026-12-01") }, snap), true);
  assert.equal(filesChangedSince({ pdf: file("q") }, null), false);
  // a zip change does not matter to the client
  assert.equal(filesChangedSince({ pdf: file("p", "2026-12-01"), zip: file("z") }, snap), false);
});
