import {
  uploadProjectFilesAction,
  moveProjectDriveFileAction,
  selectSharedDocumentAction,
  trashProjectDriveFileAction,
  provisionProjectDriveAction,
  startProjectArchitectDraftAction,
  completeProjectDriveTemplateAction,
} from "../../actions/drive.action";

import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
  setProjectPhaseAction,
  setProjectArchivedAction,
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

export const useSetProjectPhaseMutation = () => useMutation({ mutationFn: setProjectPhaseAction });

export const useSetProjectArchivedMutation = () =>
  useMutation({ mutationFn: setProjectArchivedAction });

export const useUpdateProjectMutation = () => useMutation({ mutationFn: updateProjectAction });

export const useDeleteProjectMutation = () => useMutation({ mutationFn: deleteProjectAction });

export const useUploadProjectFilesMutation = () =>
  useMutation({ mutationFn: uploadProjectFilesAction });

export const useStartArchitectDraftMutation = () =>
  useMutation({ mutationFn: startProjectArchitectDraftAction });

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
