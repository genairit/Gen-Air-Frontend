import {
  planRoomUnits,
  parseRoomLines,
  pickIndoorUnit,
} from "../src/utilities/quotation-room-wizard.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { ICatalogueItem } from "../src/interfaces/quotation.interface.ts";

const unit = (id: string, capacityBtu: number | null, price = "100"): ICatalogueItem =>
  ({ id, sku: id, capacityBtu, price }) as unknown as ICatalogueItem;
const units = [unit("u24", 24000), unit("u9", 9000), unit("u18", 18000), unit("free", 12000, "0")];

test("room lines take the last number as BTU and skip lines without one", () => {
  assert.deepEqual(parseRoomLines("סלון 18000\nחדר שינה, 9,000\nבלי מספר\n12000"), [
    { name: "סלון", btu: 18000 },
    { name: "חדר שינה", btu: 9000 },
    { name: "חדר 3", btu: 12000 },
  ]);
});

test("the smallest unit that covers the need is picked, within 3% tolerance", () => {
  assert.equal(pickIndoorUnit(units, 9000)?.id, "u9");
  assert.equal(pickIndoorUnit(units, 17500)?.id, "u18");
  assert.equal(pickIndoorUnit(units, 8800)?.id, "u9");
  assert.equal(pickIndoorUnit(units, 30000)?.id, "u24");
  assert.equal(pickIndoorUnit([unit("x", null)], 9000), null);
});

test("rooms with the same unit share one line", () => {
  const plan = planRoomUnits(
    [
      { name: "סלון", btu: 18000 },
      { name: "ממ״ד", btu: 17000 },
      { name: "חדר", btu: 9000 },
    ],
    units,
  );
  assert.deepEqual(
    plan.lines.map(line => [line.item.id, line.quantity, line.rooms]),
    [
      ["u18", 2, ["סלון", "ממ״ד"]],
      ["u9", 1, ["חדר"]],
    ],
  );
  assert.deepEqual(planRoomUnits([{ name: "א", btu: 9000 }], []).unmatched, ["א"]);
});
