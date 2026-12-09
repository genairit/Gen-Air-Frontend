import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { BUILDING_IMPORT_TIMEOUT_MS } from "../constants/building-import.constant";
import type {
  IBuildingImportRow,
  IBuildingImportResult,
} from "../interfaces/building-import.interface";

const isRow = (value: unknown): value is IBuildingImportRow =>
  isRecord(value) &&
  isNumber(value.rowNumber) &&
  typeof value.customerIsNew === "boolean" &&
  hasStringFields(value, ["status", "name", "customerName"]) &&
  (value.address === null || typeof value.address === "string") &&
  (value.projectId === null || typeof value.projectId === "string") &&
  (value.reason === null || typeof value.reason === "string");

const isResult = (value: unknown): value is IBuildingImportResult =>
  isRecord(value) &&
  typeof value.dryRun === "boolean" &&
  isNumber(value.total) &&
  isNumber(value.ready) &&
  isNumber(value.created) &&
  isNumber(value.failed) &&
  isArrayOf(isRow)(value.rows);

export const buildingImportService = {
  async template(): Promise<Blob> {
    const response = await httpClient.get<unknown>(`${API_ENDPOINTS.PROJECT_IMPORT}/template`, {
      responseType: "blob",
    });
    if (!(response.data instanceof Blob) || response.data.size === 0) {
      throw new Error("Invalid building template response");
    }
    return response.data;
  },

  async upload(file: File, dryRun: boolean): Promise<IBuildingImportResult> {
    const body = new FormData();
    body.set("file", file);
    const response = await httpClient.post<unknown>(API_ENDPOINTS.PROJECT_IMPORT, body, {
      params: { dryRun },
      timeout: BUILDING_IMPORT_TIMEOUT_MS,
    });
    return ensureResponse(API_ENDPOINTS.PROJECT_IMPORT, response.data, isResult);
  },
};
