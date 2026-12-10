import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
  isNullableNumber,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import type {
  IDrawingEvent,
  IDrawingDecision,
  IDrawingSubmission,
  IEngineeringDrawing,
} from "../interfaces/engineering-drawing.interface";

import { httpClient, ensureResponse } from "./http-client.service";
import { DRAWING_STATUS_LABELS } from "../constants/engineering-drawing.constant";

const strings = isArrayOf((x): x is string => typeof x === "string");
const hasStatus = (record: Record<string, unknown>) =>
  typeof record.status === "string" && Object.hasOwn(DRAWING_STATUS_LABELS, record.status);
const isEvent = (x: unknown): x is IDrawingEvent =>
  isRecord(x) &&
  hasStatus(x) &&
  hasStringFields(x, ["at", "actorId", "actorName", "note", "recipient"]) &&
  strings(x.checks);
const isDrawing = (x: unknown): x is IEngineeringDrawing =>
  isRecord(x) &&
  hasStatus(x) &&
  hasStringFields(x, ["id", "submitterId"]) &&
  isNullableString(x.fileName) &&
  isNullableString(x.driveId) &&
  isNullableString(x.driveVersion) &&
  isNullableString(x.quotationId) &&
  isNullableNumber(x.quotationVersion) &&
  isNumber(x.version) &&
  strings(x.checklist) &&
  isArrayOf(isEvent)(x.events) &&
  isRecord(x.files) &&
  Array.isArray(x.fileHistory) &&
  strings(x.checks) &&
  Array.isArray(x.driftAcks) &&
  Array.isArray(x.sends) &&
  (x.driveDrift === null || Array.isArray(x.driveDrift));
const path = (projectId: string) => `/engineering-drawings/${projectId}`;

export const drawingService = {
  async list(projectId: string) {
    const url = path(projectId);
    return ensureResponse(url, (await httpClient.get<unknown>(url)).data, isArrayOf(isDrawing));
  },
  async start(projectId: string) {
    const url = path(projectId) + "/start";
    return ensureResponse(url, (await httpClient.post<unknown>(url)).data, isDrawing);
  },
  async submit(projectId: string, input: IDrawingSubmission) {
    const url = path(projectId);
    return ensureResponse(url, (await httpClient.post<unknown>(url, input)).data, isDrawing);
  },
  async decide(projectId: string, id: string, input: IDrawingDecision) {
    const url = path(projectId) + `/${id}/decision`;
    return ensureResponse(url, (await httpClient.post<unknown>(url, input)).data, isDrawing);
  },
  async sync(projectId: string, id: string) {
    const url = path(projectId) + `/${id}/sync`;
    return ensureResponse(url, (await httpClient.post<unknown>(url)).data, isDrawing);
  },
  async saveChecks(projectId: string, id: string, checks: string[]) {
    const url = path(projectId) + `/${id}/checks`;
    return ensureResponse(url, (await httpClient.put<unknown>(url, { checks })).data, isDrawing);
  },
  async acknowledgeDrift(projectId: string, id: string) {
    const url = path(projectId) + `/${id}/drift-ack`;
    return ensureResponse(url, (await httpClient.post<unknown>(url)).data, isDrawing);
  },
  async cancel(projectId: string, id: string) {
    await httpClient.delete(path(projectId) + `/${id}`);
  },
  async pdf(projectId: string, id: string, signal: AbortSignal) {
    return (
      await httpClient.get<Blob>(path(projectId) + `/${id}/pdf`, { responseType: "blob", signal })
    ).data;
  },
};
