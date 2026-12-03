import type {
  IDriveFileMove,
  IDriveFileAction,
  IArchitectDraftInput,
  TArchitectUploadResult,
} from "../interfaces/drive-file.interface";

import { queryClient } from "../providers/query-client";
import { httpClient } from "../services/http-client.service";
import { DRIVE_FILE_COPY } from "../constants/drive-file.constant";
import { useDriveFeedbackStore } from "../store/drive-feedback.store";
import { FileDownloadManager } from "../managers/file-download.manager";
import { QUERY_KEYS, QUERY_ROOTS } from "../constants/query-key.constant";
import { projectActivityService } from "../services/project-activity.service";
import { QUOTATION_SHARING_KEYS } from "../constants/quotation-sharing.constant";
import { AuthorizationContext } from "../managers/authorization-context.manager";

const refreshProjectQuotation = (projectId: string) =>
  Promise.all([
    queryClient.invalidateQueries({
      queryKey: QUOTATION_SHARING_KEYS.projectQuotations(projectId),
    }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.engineeringFile(projectId) }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.architectAnalysis(projectId) }),
  ]);

export const retryProjectArchitectDraftAction = async ({
  projectId,
  input,
}: {
  projectId: string;
  input: IArchitectDraftInput;
}): Promise<void> => {
  const context = new AuthorizationContext();
  await projectActivityService.retryArchitectDraft(projectId, input);
  context.assertCurrent();
  await refreshProjectQuotation(projectId);
  context.assertCurrent();
};

export const uploadProjectFilesAction = async ({
  projectId,
  files,
  folderId = null,
}: {
  projectId: string;
  files: File[];
  folderId?: string | null;
}): Promise<TArchitectUploadResult | null> => {
  const context = new AuthorizationContext();
  useDriveFeedbackStore.getState().clear(projectId);
  const architectUpload = await projectActivityService.uploadFiles(projectId, files, folderId);
  context.assertCurrent();
  useDriveFeedbackStore.getState().show(projectId, DRIVE_FILE_COPY.UPLOAD_SUCCESS);
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE, projectId] }),
    refreshProjectQuotation(projectId),
  ]);
  context.assertCurrent();
  return architectUpload;
};

export const provisionProjectDriveAction = async (projectId: string): Promise<void> => {
  const context = new AuthorizationContext();
  await projectActivityService.provisionDrive(projectId);
  context.assertCurrent();
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE, projectId] }),
    queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT, projectId] }),
  ]);
  context.assertCurrent();
};

export const completeProjectDriveTemplateAction = async (projectId: string): Promise<void> => {
  const context = new AuthorizationContext();
  await projectActivityService.completeDriveTemplate(projectId);
  context.assertCurrent();
  await queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE, projectId] });
  context.assertCurrent();
};

export const moveProjectDriveFileAction = async ({
  projectId,
  fileId,
  folderId,
}: IDriveFileMove): Promise<void> => {
  const context = new AuthorizationContext();
  useDriveFeedbackStore.getState().clear(projectId);
  await projectActivityService.moveDriveFile(projectId, fileId, folderId);
  context.assertCurrent();
  useDriveFeedbackStore.getState().show(projectId, DRIVE_FILE_COPY.MOVE_SUCCESS);
  await queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE, projectId] });
  context.assertCurrent();
  await queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.SHARED_DOCUMENT] });
  context.assertCurrent();
};

export const trashProjectDriveFileAction = async ({
  projectId,
  fileId,
}: IDriveFileAction): Promise<void> => {
  const context = new AuthorizationContext();
  useDriveFeedbackStore.getState().clear(projectId);
  await projectActivityService.trashDriveFile(projectId, fileId);
  context.assertCurrent();
  useDriveFeedbackStore.getState().show(projectId, DRIVE_FILE_COPY.DELETE_SUCCESS);
  await queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE, projectId] });
  context.assertCurrent();
  await queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.SHARED_DOCUMENT] });
  context.assertCurrent();
};

export const selectSharedDocumentAction = async ({
  projectId,
  fileId,
}: {
  projectId: string;
  fileId: string | null;
}): Promise<void> => {
  const context = new AuthorizationContext();
  await projectActivityService.selectSharedDocument(projectId, fileId);
  context.assertCurrent();
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.SHARED_DOCUMENT] }),
    queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT, projectId] }),
  ]);
  context.assertCurrent();
};

export const downloadCommercialCostingAction = async (projectId: string): Promise<void> => {
  const context = new AuthorizationContext();
  const response = await httpClient.get<Blob>(
    `/quotation/project/${projectId}/architect-analysis/commercial-costing`,
    { responseType: "blob" },
  );
  context.assertCurrent();
  FileDownloadManager.download(response.data, "commercial-costing.xlsx");
};

export const saveCommercialExpectedSheetsAction = async ({
  projectId,
  text,
}: {
  projectId: string;
  text: string;
}): Promise<void> => {
  const context = new AuthorizationContext();
  const sheets = text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [number, revision = "", ...extra] = line.split("|").map(part => part.trim());
      if (!number || extra.length) throw new Error("הזינו מספר גיליון ומהדורה אחת בכל שורה.");
      return { number, revision };
    });
  await httpClient.put(`/quotation/project/${projectId}/architect-analysis/expected-sheets`, {
    sheets,
  });
  context.assertCurrent();
  await refreshProjectQuotation(projectId);
  context.assertCurrent();
};
