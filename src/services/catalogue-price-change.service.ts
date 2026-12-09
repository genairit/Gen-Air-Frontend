import type {
  IPriceChangeInput,
  IPriceChangeRecord,
  IPriceChangePreview,
} from "../interfaces/catalogue-price-change.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isArrayOf, isNumber } from "../utilities/guards/primitive.guard";

const isPreview = (value: unknown): value is IPriceChangePreview =>
  isRecord(value) &&
  isNumber(value.count) &&
  typeof value.summary === "string" &&
  Array.isArray(value.examples);

const isRecordEntry = (value: unknown): value is IPriceChangeRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.summary === "string" &&
  isNumber(value.percent) &&
  isNumber(value.itemCount) &&
  typeof value.canUndo === "boolean";

const isLog = isArrayOf(isRecordEntry);

class CataloguePriceChangeService {
  async log() {
    const endpoint = API_ENDPOINTS.cataloguePriceChange();
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isLog);
  }

  async preview(input: IPriceChangeInput) {
    const endpoint = API_ENDPOINTS.cataloguePriceChangePreview();
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isPreview);
  }

  async apply(input: IPriceChangeInput) {
    const endpoint = API_ENDPOINTS.cataloguePriceChange();
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isLog);
  }

  async undo(id: string) {
    const endpoint = API_ENDPOINTS.cataloguePriceChangeUndo(id);
    const response = await httpClient.post<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isLog);
  }
}
export const cataloguePriceChangeService = new CataloguePriceChangeService();
