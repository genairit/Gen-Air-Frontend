import { API_ENDPOINTS } from "../constants/api.constant";
import { TRASH_KIND_LABELS } from "../constants/trash.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { ITrashEntry, TrashKindType } from "../interfaces/trash.interface";
import { isRecord, isArrayOf, hasStringFields } from "../utilities/guards/primitive.guard";

const isTrashEntry = (value: unknown): value is ITrashEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "kind", "title", "deletedAt"]) &&
  Object.hasOwn(TRASH_KIND_LABELS, String(value.kind));

class TrashService {
  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.TRASH);
    return ensureResponse(API_ENDPOINTS.TRASH, response.data, isArrayOf(isTrashEntry));
  }

  async restore(kind: TrashKindType, id: string) {
    await httpClient.post(`${API_ENDPOINTS.TRASH}/${kind}/${id}/restore`);
  }
}
export const trashService = new TrashService();
