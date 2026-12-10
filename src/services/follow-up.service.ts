import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IFollowUps } from "../interfaces/follow-up.interface";
import { isRecord, isArrayOf, hasStringFields } from "../utilities/guards/primitive.guard";

const isNotice = (value: unknown): value is IFollowUps["quotations"][number] =>
  isRecord(value) &&
  hasStringFields(value, ["kind", "quotationId", "number", "since"]) &&
  (value.kind === "stale_draft" || value.kind === "awaiting_customer") &&
  (value.sourceVersion === null || typeof value.sourceVersion === "number");

const isTaskNotice = (value: unknown): value is IFollowUps["tasks"][number] =>
  isRecord(value) &&
  hasStringFields(value, ["taskId", "title", "since"]) &&
  (value.waitingFor === null || typeof value.waitingFor === "string") &&
  (value.projectName === null || typeof value.projectName === "string");

const isPlanNotice = (value: unknown): value is NonNullable<IFollowUps["plans"]>[number] =>
  isRecord(value) &&
  hasStringFields(value, ["planId", "projectId", "projectName", "status", "since"]);

const isFollowUps = (value: unknown): value is IFollowUps =>
  isRecord(value) &&
  isArrayOf(isNotice)(value.quotations) &&
  isArrayOf(isTaskNotice)(value.tasks) &&
  (value.plans === undefined || isArrayOf(isPlanNotice)(value.plans)) &&
  (value.openDrafts === undefined || typeof value.openDrafts === "number");

class FollowUpService {
  async mine() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.FOLLOW_UPS);
    return ensureResponse(API_ENDPOINTS.FOLLOW_UPS, response.data, isFollowUps);
  }

  /** "Continue later": the plan's notice waits another 3 days. */
  async remindPlanLater(planId: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.followUpPlanRemind(planId));
  }

  /** "Leave as a draft": the draft's follow-up waits another 3 days. */
  async remindLater(quotationId: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.followUpDraftRemind(quotationId));
  }
}
export const followUpService = new FollowUpService();
