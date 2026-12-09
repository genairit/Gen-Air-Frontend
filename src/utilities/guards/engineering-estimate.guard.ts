import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableNumber,
  isNullableString,
} from "./primitive.guard";

import {
  isEstimateScope,
  isEstimateEquipment,
  isEstimateDistribution,
} from "../engineering-estimate.utility";

import {
  ESTIMATE_SETUP,
  ESTIMATE_STATUS_LABELS,
} from "../../constants/engineering-estimate.constant";

import type {
  IEstimateArea,
  IEstimatePage,
  IEstimatePlan,
  IEstimateExport,
  IEstimatePreview,
  IEstimateListItem,
  IEstimateQuestion,
  IEstimateInputLine,
  IEstimatePricedLine,
  IEngineeringEstimate,
  IEstimateDistribution,
  IEstimateMeasurements,
} from "../../interfaces/engineering-estimate.interface";

const isString = (value: unknown): value is string => typeof value === "string";

const isEstimateDistributionRecord = (value: unknown): value is IEstimateDistribution =>
  isRecord(value) &&
  isString(value.kind) &&
  isEstimateDistribution(value.kind) &&
  (value.catalogueCode == null || isString(value.catalogueCode)) &&
  (value.metres == null || typeof value.metres === "number") &&
  (value.bends == null || typeof value.bends === "number");

const isEstimateMeasurements = (value: unknown): value is IEstimateMeasurements =>
  isRecord(value) &&
  isString(value.equipment) &&
  isEstimateEquipment(value.equipment) &&
  typeof value.pipeMetresIncludingRise === "number" &&
  typeof value.shelterSupply === "boolean" &&
  isEstimateDistributionRecord(value.distribution);

const isEstimateLine = (value: unknown): value is IEstimateInputLine =>
  isRecord(value) &&
  hasStringFields(value, ["id", "quantity", "catalogueItemId"]) &&
  (value.source == null || isString(value.source)) &&
  (value.measurements == null || isEstimateMeasurements(value.measurements));

const isEstimateArea = (value: unknown): value is IEstimateArea =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name"]) &&
  typeof value.repeatCount === "number" &&
  isArrayOf(isEstimateLine)(value.lines);

const isEstimatePlan = (value: unknown): value is IEstimatePlan =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name", "mimeType"]) &&
  typeof value.marked === "boolean";

const isEstimateQuestion = (value: unknown): value is IEstimateQuestion =>
  isRecord(value) &&
  hasStringFields(value, ["id", "prompt"]) &&
  isNullableString(value.answer) &&
  isArrayOf(isString)(value.options);

const isEstimatePricedLine = (value: unknown): value is IEstimatePricedLine =>
  isRecord(value) &&
  hasStringFields(value, ["sku", "unit", "areaId", "areaName", "quantity", "description"]) &&
  (value.source === "manual" || value.source === "rule") &&
  isNullableString(value.total) &&
  isNullableString(value.provenance) &&
  isNullableString(value.unitPrice) &&
  isNullableString(value.catalogueItemId);

const isImportedRow = (value: unknown): boolean =>
  isRecord(value) &&
  hasStringFields(value, ["id", "description", "location"]) &&
  [
    value.sku,
    value.unit,
    value.quantity,
    value.filePrice,
    value.catalogueItemId,
    value.reviewedQuantity,
  ].every(isNullableString);

export const isEngineeringEstimate = (value: unknown): value is IEngineeringEstimate =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name", "subtotal"]) &&
  typeof value.version === "number" &&
  (value.preparationStep === undefined ||
    (typeof value.preparationStep === "number" &&
      Number.isInteger(value.preparationStep) &&
      value.preparationStep >= 1 &&
      value.preparationStep <= 5)) &&
  isString(value.setupStep) &&
  Object.values(ESTIMATE_SETUP).some(step => step === value.setupStep) &&
  isString(value.scope) &&
  isEstimateScope(value.scope) &&
  isString(value.status) &&
  Object.hasOwn(ESTIMATE_STATUS_LABELS, value.status) &&
  isNullableString(value.projectId) &&
  isNullableString(value.quotationId) &&
  (value.generatedFromPlans === undefined || typeof value.generatedFromPlans === "boolean") &&
  (value.automaticQuotation === undefined || typeof value.automaticQuotation === "boolean") &&
  isNullableString(value.quotationCustomerId) &&
  typeof value.quotationUnavailable === "boolean" &&
  isNullableNumber(value.approvedVersion) &&
  isArrayOf(isEstimatePlan)(value.plans) &&
  isArrayOf(isEstimateArea)(value.areas) &&
  isArrayOf(isEstimateQuestion)(value.questions) &&
  isArrayOf(isEstimatePricedLine)(value.lines) &&
  (value.importedRows === undefined ||
    (Array.isArray(value.importedRows) &&
      value.importedRows.length === value.lines.length &&
      value.importedRows.every(isImportedRow)));

const isEstimateListItem = (value: unknown): value is IEstimateListItem =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name", "updatedAt"]) &&
  isNullableString(value.projectId) &&
  (value.subtotal === undefined || isNullableString(value.subtotal)) &&
  (value.createdByName === undefined || isNullableString(value.createdByName)) &&
  (value.projectName === undefined || isNullableString(value.projectName)) &&
  isString(value.status) &&
  Object.hasOwn(ESTIMATE_STATUS_LABELS, value.status);

export const isEstimatePage = (value: unknown): value is IEstimatePage =>
  isRecord(value) &&
  isNullableString(value.nextCursor) &&
  isArrayOf(isEstimateListItem)(value.items);

export const isEstimateQuotation = (value: unknown): value is { quotationId: string } =>
  isRecord(value) && typeof value.quotationId === "string";

export const isEstimateExport = (value: unknown): value is IEstimateExport =>
  isRecord(value) && typeof value.fileName === "string" && isNullableString(value.fileUrl);

export const isEstimatePreview = (value: unknown): value is IEstimatePreview =>
  isRecord(value) &&
  typeof value.subtotal === "string" &&
  isArrayOf(isEstimatePricedLine)(value.lines);
