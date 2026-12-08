import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import type { IStockItem } from "../interfaces/stock.interface";
import { httpClient, ensureResponse } from "./http-client.service";

const isStockItem = (value: unknown): value is IStockItem =>
  isRecord(value) &&
  hasStringFields(value, ["id", "code", "description", "unit", "location", "notes"]) &&
  isNullableString(value.quantity);

class StockService {
  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.STOCK);
    return ensureResponse(API_ENDPOINTS.STOCK, response.data, isArrayOf(isStockItem));
  }
}
export const stockService = new StockService();
