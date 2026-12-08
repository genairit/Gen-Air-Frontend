import { test } from "node:test";
import assert from "node:assert/strict";
import { toEmployeeRows } from "../src/utilities/tracking.utility.ts";

test("groups counts per employee and puts the most urgent first", () => {
  const rows = toEmployeeRows([
    { assigneeId: "a", assigneeName: "דנה", taskType: "quotation", open: 3, urgent: 0 },
    { assigneeId: "a", assigneeName: "דנה", taskType: "general", open: 1, urgent: 0 },
    { assigneeId: "b", assigneeName: "רון", taskType: "order", open: 2, urgent: 2 },
    { assigneeId: null, assigneeName: null, taskType: "general", open: 5, urgent: 0 },
  ]);

  assert.deepEqual(
    rows.map(row => [row.name, row.total, row.urgent]),
    [
      ["רון", 2, 2],
      ["ללא אחראי", 5, 0],
      ["דנה", 4, 0],
    ],
  );
  assert.deepEqual(rows[2].byType, { quotation: 3, general: 1 });
});
