import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { STOCK_IMPORT_TIMEOUT_MS } from "../constants/stock.constant";
import type { IStockImportRow, IStockImportResult } from "../interfaces/stock-import.interface";
import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
} from "../utilities/guards/primitive.guard";

const isRow = (value: unknown): value is IStockImportRow =>
  isRecord(value) &&
  isNumber(value.rowNumber) &&
  hasStringFields(value, ["code", "status"]) &&
  (value.reason === null || typeof value.reason === "string");

const isResult = (value: unknown): value is IStockImportResult =>
  isRecord(value) &&
  typeof value.dryRun === "boolean" &&
  isNumber(value.total) &&
  isNumber(value.failed) &&
  isNumber(value.created) &&
  isNumber(value.updated) &&
  isNumber(value.removed) &&
  isArrayOf(isRow)(value.rows);

export const stockImportService = {
  async template(): Promise<Blob> {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.STOCK_IMPORT_TEMPLATE, {
      responseType: "blob",
    });
    if (!(response.data instanceof Blob) || response.data.size === 0) {
      throw new Error("Invalid stock template response");
    }
    return response.data;
  },

  async upload(file: File, dryRun: boolean, removeMissing: boolean): Promise<IStockImportResult> {
    const body = new FormData();
    body.set("file", file);
    const response = await httpClient.post<unknown>(API_ENDPOINTS.STOCK_IMPORT, body, {
      params: { dryRun, removeMissing },
      timeout: STOCK_IMPORT_TIMEOUT_MS,
    });
    return ensureResponse(API_ENDPOINTS.STOCK_IMPORT, response.data, isResult);
  },
};
