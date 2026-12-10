import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import type { ITracking } from "../interfaces/tracking.interface";
import { TASK_TYPE_VALUES } from "../constants/task-type.constant";
import { httpClient, ensureResponse } from "./http-client.service";

const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isTaskRow = (value: unknown): value is ITracking["tasks"][number] =>
  isRecord(value) &&
  hasStringFields(value, ["taskType"]) &&
  TASK_TYPE_VALUES.some(type => type === value.taskType) &&
  isCount(value.open) &&
  isCount(value.urgent);

const isQuotationRow = (value: unknown): value is ITracking["quotations"][number] =>
  isRecord(value) && hasStringFields(value, ["status"]) && isCount(value.count);

const isPlanRow = (value: unknown): value is ITracking["plans"][number] =>
  isRecord(value) && hasStringFields(value, ["status"]) && isCount(value.count);

const isAgentRow = (value: unknown): value is ITracking["agents"][number] =>
  isRecord(value) && isNullableString(value.name) && isCount(value.sent) && isCount(value.won);

const isMonthRow = (value: unknown): value is ITracking["months"][number] =>
  isRecord(value) && hasStringFields(value, ["month"]) && isCount(value.sent) && isCount(value.won);

const isReasonRow = (value: unknown): value is ITracking["cancelReasons"][number] =>
  isRecord(value) && hasStringFields(value, ["reason"]) && isCount(value.count);

const isPriceChange = (value: unknown): value is ITracking["priceChanges"][number] =>
  isRecord(value) &&
  hasStringFields(value, ["at", "summary"]) &&
  isNullableString(value.by) &&
  typeof value.undone === "boolean";

const isTracking = (value: unknown): value is ITracking =>
  isRecord(value) &&
  isArrayOf(isTaskRow)(value.tasks) &&
  isArrayOf(isPlanRow)(value.plans) &&
  isArrayOf(isMonthRow)(value.months) &&
  isArrayOf(isAgentRow)(value.agents) &&
  isArrayOf(isQuotationRow)(value.quotations) &&
  isArrayOf(isReasonRow)(value.cancelReasons) &&
  isArrayOf(isPriceChange)(value.priceChanges);

class TrackingService {
  async get(range: { from?: string; to?: string } = {}) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.TRACKING, {
      params: { from: range.from || undefined, to: range.to || undefined },
    });
    return ensureResponse(API_ENDPOINTS.TRACKING, response.data, isTracking);
  }
}
export const trackingService = new TrackingService();
