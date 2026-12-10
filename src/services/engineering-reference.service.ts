import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isArrayOf } from "../utilities/guards/primitive.guard";
import type { IEngineeringReferenceSet } from "../interfaces/engineering-reference.interface";

const isSet = (value: unknown): value is IEngineeringReferenceSet =>
  isRecord(value) && typeof value.key === "string" && "data" in value;

const isSets = isArrayOf(isSet);

class EngineeringReferenceService {
  async list(signal?: AbortSignal) {
    const endpoint = API_ENDPOINTS.ENGINEERING_REFERENCE;
    const response = await httpClient.get<unknown>(endpoint, { signal });
    return ensureResponse(endpoint, response.data, isSets);
  }

  async save(key: string, data: unknown) {
    const endpoint = API_ENDPOINTS.engineeringReference(key);
    const response = await httpClient.put<unknown>(endpoint, { data });
    return ensureResponse(endpoint, response.data, isSets);
  }
}
export const engineeringReferenceService = new EngineeringReferenceService();
