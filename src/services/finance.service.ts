import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
  isNullableNumber,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IFinanceRow, IFinanceMonth, ICollectionPatch } from "../interfaces/finance.interface";

const isFinanceRow = (value: unknown): value is IFinanceRow =>
  isRecord(value) &&
  hasStringFields(value, ["projectId", "projectName"]) &&
  isNullableString(value.customerName) &&
  isNullableString(value.phase) &&
  isNullableString(value.stage) &&
  isNullableString(value.handler) &&
  isNullableString(value.followUpOn) &&
  isNullableNumber(value.orderTotal) &&
  isNumber(value.submitted) &&
  isNumber(value.paid) &&
  isNullableNumber(value.balance) &&
  isNullableNumber(value.dueNow);

const isFinanceMonth = (value: unknown): value is IFinanceMonth =>
  isRecord(value) &&
  hasStringFields(value, ["month"]) &&
  isNumber(value.submitted) &&
  isNumber(value.collected);

class FinanceService {
  async monthly() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.FINANCE_MONTHLY);
    return ensureResponse(API_ENDPOINTS.FINANCE_MONTHLY, response.data, isArrayOf(isFinanceMonth));
  }

  async updateCollection(projectId: string, patch: ICollectionPatch) {
    await httpClient.patch<unknown>(API_ENDPOINTS.financeCollection(projectId), patch);
  }

  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.FINANCE);
    return ensureResponse(API_ENDPOINTS.FINANCE, response.data, isArrayOf(isFinanceRow));
  }
}
export const financeService = new FinanceService();
