import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IEntityLogEntry, TEntityLogType } from "../interfaces/entity-log.interface";
import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

const isEntry = (value: unknown): value is IEntityLogEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "text", "createdAt"]) &&
  isNullableString(value.actorName);

class EntityLogService {
  async list(entityType: TEntityLogType, entityId: string) {
    const endpoint = API_ENDPOINTS.entityLog(entityType, entityId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isEntry));
  }

  async addNote(entityType: TEntityLogType, entityId: string, text: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.ACTIVITY_ENTITY_NOTE, { entityType, entityId, text });
  }
}
export const entityLogService = new EntityLogService();
