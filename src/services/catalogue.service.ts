import type {
  TCatalogueCreate,
  TCatalogueItemChanges,
  ICatalogueFilterOptions,
  ICatalogueDirectoryQuery,
} from "../interfaces/catalogue.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { isRecord } from "../utilities/guards/primitive.guard";
import { isCursorPageOf } from "../utilities/guards/api.guard";
import { httpClient, ensureResponse } from "./http-client.service";
import { isCatalogueItem } from "../utilities/guards/quotation.guard";

const isFilterOptions = (input: unknown): input is ICatalogueFilterOptions =>
  isRecord(input) &&
  [input.brands, input.categories, input.systems].every(
    values => Array.isArray(values) && values.every(value => typeof value === "string"),
  );

export const catalogueService = {
  async filters(signal: AbortSignal) {
    const endpoint = API_ENDPOINTS.CATALOGUE_FILTERS;
    const response = await httpClient.get<unknown>(endpoint, { signal });
    return ensureResponse(endpoint, response.data, isFilterOptions);
  },
  async list(filters: ICatalogueDirectoryQuery, cursor: string | null, signal: AbortSignal) {
    const endpoint = filters.canManage
      ? API_ENDPOINTS.CATALOGUE_MAINTENANCE
      : API_ENDPOINTS.CATALOGUE_DIRECTORY;
    const response = await httpClient.get<unknown>(endpoint, {
      signal,
      params: {
        search: filters.search,
        brand: filters.brand || undefined,
        system: filters.system || undefined,
        category: filters.category || undefined,
        batchCursor: cursor,
        pricedOnly: filters.pricedOnly,
        excludeArchived: filters.canManage,
      },
    });
    return ensureResponse(endpoint, response.data, isCursorPageOf(isCatalogueItem));
  },
  async create(input: TCatalogueCreate) {
    const endpoint = API_ENDPOINTS.CATALOGUE;
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isCatalogueItem);
  },
  async update(id: string, input: Partial<TCatalogueItemChanges & { status: string }>) {
    const endpoint = API_ENDPOINTS.catalogueById(id);
    const response = await httpClient.patch<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isCatalogueItem);
  },
};
