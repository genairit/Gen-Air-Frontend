import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IEntityLogEntry, TEntityLogType } from "../interfaces/entity-log.interface";

const isEntry = (value: unknown): value is IEntityLogEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "text", "createdAt"]) &&
  (value.kind === "event" || value.kind === "note") &&
  isNullableString(value.actorId) &&
  isNullableString(value.actorName);

class EntityLogService {
  async list(entityType: TEntityLogType, entityId: string) {
    const endpoint = API_ENDPOINTS.entityLog(entityType, entityId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isEntry));
  }

  async editNote(id: string, text: string): Promise<void> {
    await httpClient.patch(API_ENDPOINTS.activityLogEntry(id), { text });
  }

  async deleteNote(id: string): Promise<void> {
    await httpClient.delete(API_ENDPOINTS.activityLogEntry(id));
  }

  async addNote(entityType: TEntityLogType, entityId: string, text: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.ACTIVITY_ENTITY_NOTE, { entityType, entityId, text });
  }
}
export const entityLogService = new EntityLogService();
