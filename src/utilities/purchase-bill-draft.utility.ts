import {
  PURCHASE_BILL_COPY,
  PURCHASE_BILL_UNIT,
  PROJECT_BOQ_COST_PATTERN,
  PURCHASE_BILL_UNIT_LABELS,
  PROJECT_BOQ_QUANTITY_PATTERN,
} from "../constants/project-boq.constant";

import type {
  IBoqLine,
  IPurchaseBillSaveLine,
  IPurchaseBillDraftLine,
  IPurchaseBillJennyLine,
} from "../interfaces/project-boq.interface";

import Decimal from "decimal.js";
import { validateDecimal } from "./validators/decimal.validator";
import { CommandIdentityManager } from "../managers/command-identity.manager";

const MONEY_DECIMALS = 4;

export const newPurchaseBillLine = (): IPurchaseBillDraftLine => ({
  key: CommandIdentityManager.create(),
  id: null,
  materialId: "",
  materialCode: "",
  materialName: "",
  materialUnit: "",
  systemTitle: "",
  componentTitle: "",
  requiredQuantity: "",
  estimatedUnitCost: "",
  notes: "",
});

export const toNumberText = (value: string | null): string =>
  value === null ? "" : new Decimal(value).toFixed();

export const toPurchaseBillDraft = (lines: IBoqLine[]): IPurchaseBillDraftLine[] =>
  lines.map(line => ({
    key: line.id,
    id: line.id,
    materialId: line.materialId,
    materialCode: line.materialCode,
    materialName: line.materialName,
    materialUnit: line.materialUnit,
    systemTitle: line.systemTitle,
    componentTitle: line.componentTitle,
    requiredQuantity: toNumberText(line.requiredQuantity),
    estimatedUnitCost: toNumberText(line.estimatedUnitCost),
    notes: line.notes,
  }));

const lineIdentity = (
  line: Pick<IPurchaseBillDraftLine, "materialId" | "systemTitle" | "componentTitle">,
): string => JSON.stringify([line.materialId, line.systemTitle.trim(), line.componentTitle.trim()]);

export const fromJennyLines = (
  lines: IPurchaseBillJennyLine[],
  current: IPurchaseBillDraftLine[],
): IPurchaseBillDraftLine[] => {
  const currentByIdentity = new Map(current.map(line => [lineIdentity(line), line]));

  return lines.map(line => {
    const existing = currentByIdentity.get(lineIdentity(line)) ?? null;

    return {
      ...line,
      key: existing?.key ?? CommandIdentityManager.create(),
      id: existing?.id ?? null,
      requiredQuantity: toNumberText(line.requiredQuantity),
      estimatedUnitCost: existing?.estimatedUnitCost || toNumberText(line.estimatedUnitCost),
    };
  });
};

const isPositiveQuantity = (value: string): boolean =>
  PROJECT_BOQ_QUANTITY_PATTERN.test(value) && Number(value) > 0;

export const hasFractionalPurchaseBillCount = (unit: string, value: string): boolean => {
  const counted = unit === PURCHASE_BILL_UNIT.UNIT || unit === PURCHASE_BILL_UNIT.SET;
  return counted && PROJECT_BOQ_QUANTITY_PATTERN.test(value) && !new Decimal(value).isInteger();
};

export const purchaseBillUnitLabel = (unit: string): string =>
  PURCHASE_BILL_UNIT_LABELS.get(unit) ?? unit;

export const validatePurchaseBillQuantity = (unit: string, value: string) => {
  const result = validateDecimal(value);
  if (result.isValid && hasFractionalPurchaseBillCount(unit, value)) {
    return { isValid: false, errorText: PURCHASE_BILL_COPY.WHOLE_COUNT };
  }
  return result;
};

const hasValidQuantity = ({ materialUnit, requiredQuantity }: IPurchaseBillDraftLine): boolean =>
  isPositiveQuantity(requiredQuantity) &&
  !hasFractionalPurchaseBillCount(materialUnit, requiredQuantity);

export const purchaseBillPreviewQuantity = (line: IPurchaseBillDraftLine): string =>
  hasFractionalPurchaseBillCount(line.materialUnit, line.requiredQuantity)
    ? "—"
    : line.requiredQuantity || "—";

const isOptionalCost = (value: string): boolean =>
  value === "" || PROJECT_BOQ_COST_PATTERN.test(value);

export const isValidPurchaseBillLine = (line: IPurchaseBillDraftLine): boolean =>
  line.materialId.length > 0 &&
  line.systemTitle.trim().length > 0 &&
  line.componentTitle.trim().length > 0 &&
  hasValidQuantity(line) &&
  isOptionalCost(line.estimatedUnitCost);

export const isValidPurchaseBill = (lines: IPurchaseBillDraftLine[]): boolean =>
  lines.every(isValidPurchaseBillLine);

export const purchaseBillLineCost = (line: IPurchaseBillDraftLine): number | null => {
  const hasCost = line.estimatedUnitCost !== "" && isOptionalCost(line.estimatedUnitCost);

  if (!hasCost || !hasValidQuantity(line)) {
    return null;
  }

  return Number(line.requiredQuantity) * Number(line.estimatedUnitCost);
};

export const purchaseBillTotal = (lines: IPurchaseBillDraftLine[]): string =>
  lines
    .reduce((total, line) => total + (purchaseBillLineCost(line) ?? 0), 0)
    .toFixed(MONEY_DECIMALS);

export const hasMissingPurchaseBillCost = (lines: IPurchaseBillDraftLine[]): boolean =>
  lines.some(line => purchaseBillLineCost(line) === null);

export const toPurchaseBillSaveLines = (lines: IPurchaseBillDraftLine[]): IPurchaseBillSaveLine[] =>
  lines.map(line => ({
    id: line.id,
    materialId: line.materialId,
    systemTitle: line.systemTitle.trim(),
    componentTitle: line.componentTitle.trim(),
    requiredQuantity: line.requiredQuantity,
    estimatedUnitCost: line.estimatedUnitCost === "" ? null : line.estimatedUnitCost,
    notes: line.notes.trim(),
  }));

export const isPurchaseBillDirty = (
  draft: IPurchaseBillDraftLine[],
  saved: IPurchaseBillDraftLine[],
): boolean =>
  JSON.stringify(toPurchaseBillSaveLines(draft)) !== JSON.stringify(toPurchaseBillSaveLines(saved));

export const countMissingQuantities = (lines: IPurchaseBillJennyLine[]): number =>
  lines.filter(line => line.requiredQuantity === null).length;
