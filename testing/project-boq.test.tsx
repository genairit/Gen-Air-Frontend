import {
  fromJennyLines,
  purchaseBillTotal,
  toPurchaseBillDraft,
  isPurchaseBillDirty,
  countMissingQuantities,
  isValidPurchaseBillLine,
  toPurchaseBillSaveLines,
} from "../src/utilities/purchase-bill-draft.utility";

import { test } from "node:test";
import assert from "node:assert/strict";
import { act, create } from "react-test-renderer";
import Button from "../src/components/Button/Button";
import TextField from "../src/components/TextField/TextField";
import BoqLineEditor from "../src/pages/project-boq/BoqLineEditor";
import type { IBoqLine } from "../src/interfaces/project-boq.interface";
import PurchaseBillDocument from "../src/pages/project-boq/components/PurchaseBillDocument";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
const line: IBoqLine = {
  id: "line-1",
  materialId: "material-1",
  sourceKey: "source-1",
  systemTitle: "Cooling",
  componentTitle: "Unit",
  materialCode: "MAT-1",
  materialName: "Bracket",
  materialCategory: "Mounting",
  materialSpecification: null,
  materialUnit: "unit",
  sourceBasis: "fixed",
  proposedQuantity: "2",
  requiredQuantity: "2",
  quantityOverridden: false,
  estimatedUnitCost: null,
  estimatedLineCost: null,
  reviewState: "confirmed",
  notes: "",
  displayOrder: 0,
  requestedQuantity: null,
  orderedQuantity: null,
  remainingQuantity: null,
};
const save = async () => {};

test("BOQ row hides writes for read-only users", async () => {
  const state = { renderer: null as ReturnType<typeof create> | null };
  await act(async () => {
    state.renderer = create(
      <BoqLineEditor line={line} revision={1} onSave={save} canManage={false} />,
    );
  });
  try {
    assert.equal(state.renderer!.root.findAllByType(Button).length, 0);
    assert.ok(state.renderer!.root.findAllByType(TextField).every(field => field.props.disabled));
  } finally {
    await act(async () => state.renderer?.unmount());
  }
});

test("BOQ row remounts with regenerated server quantities", async () => {
  const state = { renderer: null as ReturnType<typeof create> | null };
  await act(async () => {
    state.renderer = create(
      <BoqLineEditor canManage line={line} revision={1} onSave={save} key={`${line.id}:1`} />,
    );
  });
  try {
    const updated = { ...line, requiredQuantity: "5", estimatedUnitCost: "120" };
    await act(async () => {
      state.renderer!.update(
        <BoqLineEditor canManage revision={2} onSave={save} line={updated} key={`${line.id}:2`} />,
      );
    });
    const fields = state.renderer!.root.findAllByType(TextField);
    assert.equal(fields[0].props.value, "5");
    assert.equal(fields[1].props.value, "120");
  } finally {
    await act(async () => state.renderer?.unmount());
  }
});

const draftLine = {
  key: "k1",
  id: null,
  materialId: "material-1",
  materialCode: "MAT-1",
  materialName: "Bracket",
  materialUnit: "unit",
  systemTitle: "קומה 1",
  componentTitle: "מזגן",
  requiredQuantity: "4",
  estimatedUnitCost: "12.5",
  notes: "",
};

test("purchase bill draft converts server lines and detects edits", () => {
  const saved = toPurchaseBillDraft([
    { ...line, requiredQuantity: "2.00000000", estimatedUnitCost: "10.0000" },
  ]);
  assert.equal(saved[0].requiredQuantity, "2");
  assert.equal(saved[0].estimatedUnitCost, "10");
  assert.equal(isPurchaseBillDirty(saved, saved), false);
  assert.equal(isPurchaseBillDirty([{ ...saved[0], requiredQuantity: "3" }], saved), true);
});

test("purchase bill draft validates required fields and sums known costs", () => {
  assert.equal(isValidPurchaseBillLine(draftLine), true);
  assert.equal(isValidPurchaseBillLine({ ...draftLine, requiredQuantity: "0" }), false);
  assert.equal(isValidPurchaseBillLine({ ...draftLine, systemTitle: " " }), false);
  assert.equal(isValidPurchaseBillLine({ ...draftLine, estimatedUnitCost: "" }), true);
  assert.equal(purchaseBillTotal([draftLine, { ...draftLine, estimatedUnitCost: "" }]), "50.0000");
  assert.deepEqual(
    toPurchaseBillSaveLines([{ ...draftLine, estimatedUnitCost: "" }])[0].estimatedUnitCost,
    null,
  );
});

test("Jenny lines without a fixed amount stay empty for the user to fill", () => {
  const lines = fromJennyLines(
    [{ ...draftLine, requiredQuantity: null, estimatedUnitCost: null }],
    [],
  );
  assert.equal(lines[0].requiredQuantity, "");
  assert.equal(lines[0].id, null);
  assert.equal(isValidPurchaseBillLine(lines[0]), false);
  assert.equal(
    countMissingQuantities([{ ...draftLine, requiredQuantity: null, estimatedUnitCost: null }]),
    1,
  );
});

test("Jenny lines reuse the matching saved row so purchase records stay linked", () => {
  const saved = { ...draftLine, key: "line-1", id: "line-1", estimatedUnitCost: "9" };
  const [line] = fromJennyLines(
    [{ ...draftLine, systemTitle: " קומה 1 ", requiredQuantity: "6", estimatedUnitCost: null }],
    [saved],
  );
  assert.equal(line.id, "line-1");
  assert.equal(line.requiredQuantity, "6");
  assert.equal(line.estimatedUnitCost, "9");
});

test("purchase bill preview marks a partial total when a cost is missing", async () => {
  const state = { renderer: null as ReturnType<typeof create> | null };
  await act(async () => {
    state.renderer = create(
      <PurchaseBillDocument
        projectName="מגדלי הים"
        lines={[draftLine, { ...draftLine, key: "k2", estimatedUnitCost: "" }]}
      />,
    );
  });
  try {
    const text = JSON.stringify(state.renderer!.toJSON());
    assert.ok(text.includes("עלות משוערת חלקית לפני מע״מ"));
    assert.ok(text.includes("חסרה עלות"));
    assert.ok(text.includes("₪50.00"));
  } finally {
    await act(async () => state.renderer?.unmount());
  }
});
