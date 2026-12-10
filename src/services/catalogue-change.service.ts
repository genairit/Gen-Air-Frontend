import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isArrayOf } from "../utilities/guards/primitive.guard";
import type { ICatalogueChangeEntry } from "../interfaces/catalogue-change.interface";

const isEntry = (value: unknown): value is ICatalogueChangeEntry =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.sku === "string" &&
  typeof value.action === "string" &&
  typeof value.createdAt === "string" &&
  isRecord(value.changes);

class CatalogueChangeService {
  async log(signal?: AbortSignal) {
    const endpoint = API_ENDPOINTS.catalogueChangeLog();
    const response = await httpClient.get<unknown>(endpoint, { signal });
    return ensureResponse(endpoint, response.data, isArrayOf(isEntry));
  }
}
export const catalogueChangeService = new CatalogueChangeService();
