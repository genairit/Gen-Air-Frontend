import type {
  IExecutionRow,
  IExecutionDue,
  IExecutionMark,
  IExecutionStage,
  IProjectExecution,
  IExecutionNotesInput,
  IExecutionTermsInput,
  IExecutionMarksInput,
  IExecutionTeamMember,
} from "../interfaces/project-execution.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { EXECUTION_MARK_STATES } from "../constants/project-execution.constant";
import { isRecord, isArrayOf, hasStringFields } from "../utilities/guards/primitive.guard";

const isMark = (value: unknown): value is IExecutionMark =>
  isRecord(value) &&
  hasStringFields(value, ["at", "by", "state"]) &&
  Object.values<string>(EXECUTION_MARK_STATES).includes(value.state as string);

const isRow = (value: unknown): value is IExecutionRow =>
  isRecord(value) &&
  hasStringFields(value, ["name", "projectId"]) &&
  (value.floor === null || typeof value.floor === "number") &&
  (value.apartment === null || typeof value.apartment === "string") &&
  (value.note == null || typeof value.note === "string") &&
  (value.pipeIn == null || typeof value.pipeIn === "string") &&
  isRecord(value.marks) &&
  Object.values(value.marks).every(isMark);

const isMember = (value: unknown): value is IExecutionTeamMember =>
  isRecord(value) && hasStringFields(value, ["name", "userId"]);

const isStage = (value: unknown): value is IExecutionStage =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name"]) &&
  typeof value.pct === "number" &&
  isArrayOf(
    (item): item is { key: string; label: string } =>
      isRecord(item) && hasStringFields(item, ["key", "label"]),
  )(value.items);

const isExecutionDue = (value: unknown): value is IExecutionDue =>
  isRecord(value) &&
  typeof value.due === "number" &&
  typeof value.total === "number" &&
  typeof value.withoutPrice === "number" &&
  isArrayOf(
    (stage): stage is IExecutionDue["stages"][number] =>
      isRecord(stage) &&
      typeof stage.due === "number" &&
      typeof stage.pct === "number" &&
      typeof stage.name === "string",
  )(value.stages);

const isExecution = (value: unknown): value is IProjectExecution =>
  isRecord(value) &&
  typeof value.buildingId === "string" &&
  typeof value.canMark === "boolean" &&
  typeof value.canEditTeam === "boolean" &&
  typeof value.canEditTerms === "boolean" &&
  isArrayOf(isStage)(value.stages) &&
  isArrayOf(isRow)(value.rows) &&
  isArrayOf(isMember)(value.team);

class ProjectExecutionService {
  async get(projectId: string) {
    const endpoint = API_ENDPOINTS.projectExecution(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isExecution);
  }

  async getDue(projectId: string) {
    const endpoint = API_ENDPOINTS.projectExecutionDue(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isExecutionDue);
  }

  async export(projectId: string): Promise<Blob> {
    const response = await httpClient.get<unknown>(
      API_ENDPOINTS.projectExecutionExport(projectId),
      {
        responseType: "blob",
      },
    );
    const blob = response.data;
    if (!(blob instanceof Blob) || blob.size === 0) throw new Error("Invalid export response");
    return blob;
  }

  async setMarks(projectId: string, input: IExecutionMarksInput) {
    const endpoint = API_ENDPOINTS.projectExecutionMarks(projectId);
    const response = await httpClient.put<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isExecution);
  }

  async setTerms(buildingId: string, input: IExecutionTermsInput) {
    const endpoint = API_ENDPOINTS.projectExecutionTerms(buildingId);
    const response = await httpClient.put<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isExecution);
  }

  async setNotes(projectId: string, input: IExecutionNotesInput) {
    const endpoint = API_ENDPOINTS.projectExecutionNotes(projectId);
    const response = await httpClient.put<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isExecution);
  }

  async setTeam(buildingId: string, userIds: string[]) {
    const endpoint = API_ENDPOINTS.projectExecutionTeam(buildingId);
    const response = await httpClient.put<unknown>(endpoint, { userIds });
    return ensureResponse(endpoint, response.data, isExecution);
  }
}
export const projectExecutionService = new ProjectExecutionService();
