import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

export interface IUnseenOrder {
  id: string;
  number: string;
  customerName: string;
  orderedAt: string | null;
  orderedBy: string | null;
  projectName: string | null;
}

const isUnseenOrder = (value: unknown): value is IUnseenOrder =>
  isRecord(value) &&
  hasStringFields(value, ["id", "number", "customerName"]) &&
  isNullableString(value.orderedAt) &&
  isNullableString(value.orderedBy) &&
  isNullableString(value.projectName);

export const unseenOrdersService = {
  async list(): Promise<IUnseenOrder[]> {
    const endpoint = API_ENDPOINTS.quotationUnseenOrders;
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isUnseenOrder));
  },
  async markSeen(id: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.quotationBillingSeen(id));
  },
};
