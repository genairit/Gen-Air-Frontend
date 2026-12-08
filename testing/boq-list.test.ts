import { test } from "node:test";
import assert from "node:assert/strict";
import { filterBoqs } from "../src/utilities/boq-list.utility.ts";
import type { IEstimateListItem } from "../src/interfaces/engineering-estimate.interface.ts";

const item = (over: Partial<IEstimateListItem>): IEstimateListItem => ({
  id: "1",
  name: "כתב כמויות מיזוג",
  updatedAt: "2026-12-01T10:00:00Z",
  projectId: "p1",
  projectName: "מגדלי הים",
  status: "draft",
  createdByName: "דנה כהן",
  ...over,
});

test("search matches title, project or owner", () => {
  const items = [item({}), item({ id: "2", name: "עשן", projectName: null, createdByName: null })];
  assert.equal(filterBoqs(items, "הים").length, 1);
  assert.equal(filterBoqs(items, "עשן").length, 1);
  assert.equal(filterBoqs(items, "כהן").length, 1);
  assert.equal(filterBoqs(items, "  ").length, 2);
});
