import { TASK_STATUS_VALUES } from "../constants/task.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isNullableString } from "../utilities/guards/primitive.guard";
import { TASK_TYPE_VALUES, type TaskType } from "../constants/task-type.constant";
import type { ICaseItem, IEngineeringFile } from "../interfaces/engineering-file.interface";

const endpoint = (projectId: string) => `/engineering-file/${projectId}`;
const isItem = (value: unknown): value is ICaseItem =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.text === "string" &&
  typeof value.done === "boolean" &&
  (value.stage == null || typeof value.stage === "string") &&
  (value.due == null || typeof value.due === "string");

const isActionSet = (actions: unknown) =>
  isRecord(actions) &&
  [
    "start",
    "updateChecklist",
    "submitDrawing",
    "approveDrawing",
    "editQuotation",
    "approveQuotation",
  ].every(key => typeof actions[key] === "boolean");

const isFile = (value: unknown): value is IEngineeringFile =>
  isRecord(value) &&
  isNullableString(value.owner) &&
  isActionSet(value.actions) &&
  ["quotation", "order", "review", "complete"].some(key => key === value.milestone) &&
  Array.isArray(value.tasks) &&
  value.tasks.every(
    task =>
      isRecord(task) &&
      typeof task.id === "string" &&
      TASK_TYPE_VALUES.some(type => type === task.type) &&
      TASK_STATUS_VALUES.some(status => status === task.status) &&
      isNullableString(task.owner) &&
      isNullableString(task.waitingFor) &&
      isNullableString(task.followUpAt) &&
      Array.isArray(task.checklist) &&
      task.checklist.every(isItem),
  ) &&
  (value.quotation === null ||
    (isRecord(value.quotation) &&
      typeof value.quotation.id === "string" &&
      typeof value.quotation.number === "string" &&
      typeof value.quotation.version === "number" &&
      typeof value.quotation.status === "string" &&
      typeof value.quotation.sent === "boolean" &&
      isNullableString(value.quotation.recipient) &&
      isNullableString(value.quotation.followUpAt) &&
      typeof value.quotation.accepted === "boolean")) &&
  (value.drawing === null ||
    (isRecord(value.drawing) &&
      typeof value.drawing.id === "string" &&
      typeof value.drawing.version === "number" &&
      typeof value.drawing.status === "string"));

export const engineeringFileService = {
  async apartmentProgress(buildingId: string, ids: string[]) {
    const url = endpoint(buildingId) + "/apartments/progress";
    const response = await httpClient.post<unknown>(url, { ids });
    return ensureResponse(
      url,
      response.data,
      (values): values is Array<{ id: string; milestone: IEngineeringFile["milestone"] }> =>
        Array.isArray(values) &&
        values.every(
          value =>
            isRecord(value) &&
            typeof value.id === "string" &&
            ["quotation", "order", "review", "complete"].some(key => key === value.milestone),
        ),
    );
  },
  async get(projectId: string) {
    const url = endpoint(projectId);
    return ensureResponse(url, (await httpClient.get<unknown>(url)).data, isFile);
  },
  async start(projectId: string, type: TaskType) {
    const url = endpoint(projectId) + "/slots";
    return ensureResponse(
      url,
      (await httpClient.post<unknown>(url, { type })).data,
      (value): value is { id: string } => isRecord(value) && typeof value.id === "string",
    );
  },
  async putItem(projectId: string, taskId: string, item: ICaseItem) {
    const url = `${endpoint(projectId)}/tasks/${taskId}/checklist/${item.id}`;
    return ensureResponse(
      url,
      (
        await httpClient.put<unknown>(url, {
          text: item.text,
          done: item.done,
          ...(item.stage !== undefined && { stage: item.stage }),
          ...(item.due !== undefined && { due: item.due }),
        })
      ).data,
      isItem,
    );
  },
  async setHandler(projectId: string, kind: "case" | "billing", userId: string | null) {
    const url = endpoint(projectId) + "/handler";
    return ensureResponse(
      url,
      (await httpClient.put<unknown>(url, { kind, userId })).data,
      (value): value is { moved: number } => isRecord(value) && typeof value.moved === "number",
    );
  },
  async deleteItem(projectId: string, taskId: string, itemId: string) {
    await httpClient.delete(`${endpoint(projectId)}/tasks/${taskId}/checklist/${itemId}`);
  },
};
