import type {
  IProgressRow,
  IProgressLatest,
  IProjectProgress,
  IProgressOpenTask,
} from "../interfaces/project-progress.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { TASK_STATUS_LABELS } from "../constants/task.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isArrayOf, hasStringFields } from "../utilities/guards/primitive.guard";

const isStatus = (value: unknown) =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(TASK_STATUS_LABELS, value);

const isLatest = (value: unknown): value is IProgressLatest =>
  isRecord(value) &&
  hasStringFields(value, ["title", "taskType", "updatedAt"]) &&
  (value.assignee === null || typeof value.assignee === "string") &&
  isStatus(value.status);

const isRow = (value: unknown): value is IProgressRow =>
  isRecord(value) &&
  hasStringFields(value, ["name", "projectId"]) &&
  typeof value.taskCount === "number" &&
  (value.floor === null || typeof value.floor === "number") &&
  (value.apartment === null || typeof value.apartment === "string") &&
  (value.latest === null || isLatest(value.latest));

const isOpenTask = (value: unknown): value is IProgressOpenTask =>
  isRecord(value) &&
  hasStringFields(value, ["id", "title", "taskType", "projectName"]) &&
  typeof value.isUrgent === "boolean" &&
  (value.assignee === null || typeof value.assignee === "string") &&
  isStatus(value.status);

const isProgress = (value: unknown): value is IProjectProgress =>
  isRecord(value) &&
  typeof value.openTaskCount === "number" &&
  isArrayOf(isRow)(value.rows) &&
  isArrayOf(isOpenTask)(value.openTasks);

class ProjectProgressService {
  async get(projectId: string) {
    const endpoint = API_ENDPOINTS.projectProgress(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isProgress);
  }
}
export const projectProgressService = new ProjectProgressService();
