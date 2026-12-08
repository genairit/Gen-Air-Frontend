import {
  isApiProject,
  isApiDriveItem,
  isApiDriveContents,
  isApiSharedDocument,
  isApiStageTransition,
} from "../utilities/guards/api.guard";

import {
  isRecord,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import type { IApiProject } from "../interfaces/api.interface";
import { httpClient, ensureResponse } from "./http-client.service";
import { validateProjectFiles } from "../utilities/drive-upload.utility";
import type { IProjectTimelineEntry } from "../interfaces/project.interface";
import { isDriveUploadPolicy } from "../utilities/guards/drive-upload.guard";
import type { IArchitectDraftInput } from "../interfaces/drive-file.interface";
import { API_ENDPOINTS, DRIVE_UPLOAD_FIELD_NAME } from "../constants/api.constant";
import { isExistingDriveFolderPreview } from "../utilities/guards/existing-drive-folder.guard";
import type { IExistingDriveFolderPreview } from "../interfaces/existing-drive-folder.interface";

const toFolderParams = (folderId: string | null) => (folderId ? { folderId } : {});

const TIMELINE_KINDS = ["stage", "task", "quotation", "note"];

const isProjectTimelineEntry = (value: unknown): value is IProjectTimelineEntry =>
  isRecord(value) &&
  hasStringFields(value, ["id", "at", "subject"]) &&
  typeof value.kind === "string" &&
  TIMELINE_KINDS.includes(value.kind) &&
  isNullableString(value.actorName) &&
  isNullableString(value.fromStatus) &&
  isNullableString(value.toStatus);

class ProjectActivityService {
  async getTimeline(projectId: string) {
    const endpoint = API_ENDPOINTS.projectTimeline(projectId);
    const response = await httpClient.get<unknown>(endpoint);

    return ensureResponse(endpoint, response.data, isArrayOf(isProjectTimelineEntry));
  }

  async addNote(projectId: string, text: string): Promise<void> {
    await httpClient.post(API_ENDPOINTS.ACTIVITY_NOTE, { projectId, text });
  }

  async getTransitions(projectId: string) {
    const endpoint = API_ENDPOINTS.projectTransitions(projectId);
    const response = await httpClient.get<unknown>(endpoint);

    return ensureResponse(endpoint, response.data, isArrayOf(isApiStageTransition));
  }

  async getDriveContents(projectId: string, folderId: string | null) {
    const endpoint = API_ENDPOINTS.projectDriveContents(projectId);
    const response = await httpClient.get<unknown>(endpoint, { params: toFolderParams(folderId) });

    return ensureResponse(endpoint, response.data, isApiDriveContents);
  }

  async getSharedDocument(projectId: string) {
    const endpoint = API_ENDPOINTS.projectSharedDocument(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isApiSharedDocument);
  }

  async selectSharedDocument(projectId: string, fileId: string | null) {
    const endpoint = API_ENDPOINTS.projectSharedDocument(projectId);
    const response = await httpClient.patch<unknown>(endpoint, { fileId });
    return ensureResponse(endpoint, response.data, isApiSharedDocument);
  }

  async provisionDrive(projectId: string) {
    const endpoint = API_ENDPOINTS.projectDriveProvision(projectId);
    const response = await httpClient.post<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async previewExistingDriveFolder(
    reference: string,
    buildingId: string | null,
    signal: AbortSignal,
  ): Promise<IExistingDriveFolderPreview> {
    const endpoint = API_ENDPOINTS.EXISTING_DRIVE_FOLDER_PREVIEW;
    const building = buildingId ? { buildingId } : {};
    const response = await httpClient.post<unknown>(
      endpoint,
      { reference, ...building },
      { signal },
    );
    return ensureResponse(endpoint, response.data, isExistingDriveFolderPreview);
  }

  async completeDriveTemplate(projectId: string): Promise<IApiProject> {
    const endpoint = API_ENDPOINTS.projectDriveCompleteTemplate(projectId);
    const response = await httpClient.post<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async getUploadPolicy() {
    const endpoint = API_ENDPOINTS.DRIVE_UPLOAD_POLICY;
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isDriveUploadPolicy);
  }

  async moveDriveFile(projectId: string, fileId: string, folderId: string | null) {
    await httpClient.patch(
      API_ENDPOINTS.projectDriveFile(projectId, fileId),
      toFolderParams(folderId),
    );
  }

  async trashDriveFile(projectId: string, fileId: string) {
    await httpClient.delete(API_ENDPOINTS.projectDriveFile(projectId, fileId));
  }

  async uploadFiles(projectId: string, files: File[], folderId: string | null = null) {
    const policy = await this.getUploadPolicy();
    await validateProjectFiles(files, policy);
    const formData = new FormData();

    files.forEach(file => formData.append(DRIVE_UPLOAD_FIELD_NAME, file));

    const endpoint = API_ENDPOINTS.projectDriveFiles(projectId);
    const response = await httpClient.post<unknown>(endpoint, formData, {
      params: toFolderParams(folderId),
    });
    return ensureResponse(endpoint, response.data, isArrayOf(isApiDriveItem));
  }

  async startArchitectDraft(projectId: string, input: IArchitectDraftInput) {
    await httpClient.post(API_ENDPOINTS.projectArchitectDraftRetry(projectId), input);
  }
}

export const projectActivityService = new ProjectActivityService();
