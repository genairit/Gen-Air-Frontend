import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
} from "../utilities/guards/primitive.guard";

import type {
  IScannedItem,
  IScannedQuotation,
  IScannedCatalogueMatch,
} from "../interfaces/quotation-scan.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { QUOTATION_SCAN_TIMEOUT_MS } from "../constants/quotation-scan.constant";

const isMatch = (value: unknown): value is IScannedCatalogueMatch =>
  isRecord(value) && hasStringFields(value, ["id", "sku", "description", "price", "unit"]);
const isOptionalMatch = (value: unknown) => value === null || isMatch(value);
const isItem = (value: unknown): value is IScannedItem =>
  isRecord(value) &&
  typeof value.isSection === "boolean" &&
  hasStringFields(value, ["code", "description", "unit"]) &&
  isNumber(value.quantity) &&
  isNumber(value.price) &&
  isOptionalMatch(value.match) &&
  isOptionalMatch(value.suggestion);
const isScan = (value: unknown): value is IScannedQuotation =>
  isRecord(value) &&
  hasStringFields(value, ["company", "number", "date", "project", "discount", "notes"]) &&
  isRecord(value.client) &&
  isArrayOf(isItem)(value.items);

export const quotationScanService = {
  async scan(file: File): Promise<IScannedQuotation> {
    const data = new FormData();
    data.set("file", file);
    const response = await httpClient.post<unknown>(API_ENDPOINTS.QUOTATION_SCAN, data, {
      timeout: QUOTATION_SCAN_TIMEOUT_MS,
    });
    return ensureResponse(API_ENDPOINTS.QUOTATION_SCAN, response.data, isScan);
  },
};
