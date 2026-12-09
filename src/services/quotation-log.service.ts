import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

export interface IQuotationLogEntry {
  id: string;
  action: string;
  version: number;
  toStatus: string;
  actorName: string;
  fromStatus: string;
  occurredAt: string;
  reason: string | null;
}

const isEntry = (value: unknown): value is IQuotationLogEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "action", "actorName", "occurredAt"]) &&
  typeof value.version === "number" &&
  isNullableString(value.reason);

export const quotationLogService = {
  async list(id: string): Promise<IQuotationLogEntry[]> {
    const endpoint = API_ENDPOINTS.quotationLog(id);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isEntry));
  },
};
