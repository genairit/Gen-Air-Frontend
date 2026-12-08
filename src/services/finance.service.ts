import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
  isNullableNumber,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import type { IFinanceRow } from "../interfaces/finance.interface";
import { httpClient, ensureResponse } from "./http-client.service";

const isFinanceRow = (value: unknown): value is IFinanceRow =>
  isRecord(value) &&
  hasStringFields(value, ["projectId", "projectName"]) &&
  isNullableString(value.customerName) &&
  isNullableString(value.phase) &&
  isNullableNumber(value.orderTotal) &&
  isNumber(value.submitted) &&
  isNumber(value.paid) &&
  isNullableNumber(value.balance) &&
  isNullableNumber(value.dueNow);

class FinanceService {
  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.FINANCE);
    return ensureResponse(API_ENDPOINTS.FINANCE, response.data, isArrayOf(isFinanceRow));
  }
}
export const financeService = new FinanceService();
