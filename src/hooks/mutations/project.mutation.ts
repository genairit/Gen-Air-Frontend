import {
  uploadProjectFilesAction,
  moveProjectDriveFileAction,
  selectSharedDocumentAction,
  trashProjectDriveFileAction,
  provisionProjectDriveAction,
  retryProjectArchitectDraftAction,
  completeProjectDriveTemplateAction,
} from "../../actions/drive.action";

import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
  moveProjectToStageAction,
} from "../../actions/project.action";

import { useMutation } from "@tanstack/react-query";
import { clearProjectDraft } from "../../utilities/project-draft.utility";

export const useMoveProjectStageMutation = () =>
  useMutation({ mutationFn: moveProjectToStageAction });

export const useCreateProjectMutation = (draftUserId: string | null = null) =>
  useMutation({
    mutationFn: createProjectAction,
    onMutate: () => draftUserId,
    onSuccess: (_savedId, _values, userId) => clearProjectDraft(userId ?? null),
  });

export const useUpdateProjectMutation = () => useMutation({ mutationFn: updateProjectAction });

export const useDeleteProjectMutation = () => useMutation({ mutationFn: deleteProjectAction });

export const useUploadProjectFilesMutation = () =>
  useMutation({ mutationFn: uploadProjectFilesAction });

export const useRetryArchitectDraftMutation = () =>
  useMutation({ mutationFn: retryProjectArchitectDraftAction });

export const useProvisionProjectDriveMutation = () =>
  useMutation({ mutationFn: provisionProjectDriveAction });

export const useCompleteProjectDriveTemplateMutation = () =>
  useMutation({ mutationFn: completeProjectDriveTemplateAction });

export const useMoveProjectDriveFileMutation = () =>
  useMutation({ mutationFn: moveProjectDriveFileAction });
export const useTrashProjectDriveFileMutation = () =>
  useMutation({ mutationFn: trashProjectDriveFileAction });

export const useSelectSharedDocumentMutation = () =>
  useMutation({ mutationFn: selectSharedDocumentAction });
