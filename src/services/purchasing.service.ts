import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IPurchasingFolders } from "../interfaces/purchasing.interface";

const isPurchasingFolders = (value: unknown): value is IPurchasingFolders =>
  isRecord(value) &&
  hasStringFields(value, ["projectId", "projectName"]) &&
  isNullableString(value.customerName) &&
  isNullableString(value.phase) &&
  isNullableString(value.purchaseOrdersUrl) &&
  isNullableString(value.equipmentOrdersUrl);

class PurchasingService {
  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.PURCHASING_FOLDERS);
    return ensureResponse(
      API_ENDPOINTS.PURCHASING_FOLDERS,
      response.data,
      isArrayOf(isPurchasingFolders),
    );
  }
}
export const purchasingService = new PurchasingService();
