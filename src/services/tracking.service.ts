import { API_ENDPOINTS } from "../constants/api.constant";
import type { ITracking } from "../interfaces/tracking.interface";
import { TASK_TYPE_VALUES } from "../constants/task-type.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isArrayOf, hasStringFields } from "../utilities/guards/primitive.guard";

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

const isTracking = (value: unknown): value is ITracking =>
  isRecord(value) &&
  isArrayOf(isTaskRow)(value.tasks) &&
  isArrayOf(isQuotationRow)(value.quotations);

class TrackingService {
  async get(range: { from?: string; to?: string } = {}) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.TRACKING, {
      params: { from: range.from || undefined, to: range.to || undefined },
    });
    return ensureResponse(API_ENDPOINTS.TRACKING, response.data, isTracking);
  }
}
export const trackingService = new TrackingService();
