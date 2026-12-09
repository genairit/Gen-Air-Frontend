import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IPlanListEntry } from "../interfaces/plan-list.interface";

const isPlanListEntry = (value: unknown): value is IPlanListEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "projectId", "projectName", "status", "submitterName"]) &&
  isNumber(value.version) &&
  isNullableString(value.parentProjectId) &&
  isNullableString(value.parentProjectName) &&
  isNullableString(value.executionStatus) &&
  isNullableString(value.updatedAt);

class PlanListService {
  async list() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.ENGINEERING_DRAWINGS);
    return ensureResponse(
      API_ENDPOINTS.ENGINEERING_DRAWINGS,
      response.data,
      isArrayOf(isPlanListEntry),
    );
  }
}
export const planListService = new PlanListService();
