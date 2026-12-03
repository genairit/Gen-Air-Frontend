import {
  PROJECT_PAGE_COPY,
  PROJECT_PAGE_STATUS_COPY,
} from "../../../constants/project-page.constant";

import type {
  IDriveFolderLocation,
  TArchitectUploadResult,
} from "../../../interfaces/drive-file.interface";

import {
  useUploadProjectFilesMutation,
  useRetryArchitectDraftMutation,
} from "../../../hooks/mutations/project.mutation";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { type FC, useState } from "react";
import { usePageStyles } from "../../page.style";
import DriveFolderDialog from "./DriveFolderDialog";
import Button from "../../../components/Button/Button";
import DropZone from "../../../components/DropZone/DropZone";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useDriveUploadPolicyQuery } from "../../../hooks/queries/project.query";
import { DRIVE_FILE_COPY, ROOT_DRIVE_LOCATION } from "../../../constants/drive-file.constant";
import { getUploadAccept, getUploadDescription } from "../../../utilities/drive-upload.utility";

interface IProjectDriveUploadProps {
  projectId: string;
  waitingForFolders?: boolean;
  defaultFolder?: IDriveFolderLocation;
  onArchitectUpload?: (result: TArchitectUploadResult) => void;
}

const ProjectDriveUpload: FC<IProjectDriveUploadProps> = ({
  projectId,
  defaultFolder,
  onArchitectUpload,
  waitingForFolders = false,
}) => {
  const styles = usePageStyles();
  const user = useSessionUser();
  const canUpload = hasPermission(user, PERMISSIONS.DRIVE_UPLOAD);
  const [selectedPath, setSelectedPath] = useState<IDriveFolderLocation[] | null>(null);
  const path =
    selectedPath ?? (defaultFolder ? [ROOT_DRIVE_LOCATION, defaultFolder] : [ROOT_DRIVE_LOCATION]);
  const [isChoosing, setIsChoosing] = useState(false);
  const uploadMutation = useUploadProjectFilesMutation();
  const retry = useRetryArchitectDraftMutation();
  const result = uploadMutation.data;
  const pendingDraft = !onArchitectUpload && result?.state === "pending" ? result.input : null;
  const uploadPolicy = useDriveUploadPolicyQuery();
  const uploadDisabled = waitingForFolders || uploadMutation.isPending || retry.isPending;
  const location = path.at(-1) ?? ROOT_DRIVE_LOCATION;
  const destinationLabel = `${DRIVE_FILE_COPY.UPLOAD_DESTINATION}: ${path.map(folder => folder.name).join(" / ")}`;
  const chooseFolder = (selectedPath: IDriveFolderLocation[]) => {
    setSelectedPath(selectedPath);
    setIsChoosing(false);
  };
  const uploadFiles = (files: File[]) => {
    if (!uploadDisabled) {
      retry.reset();
      uploadMutation.mutate(
        { projectId, files, folderId: location.folderId },
        {
          onSuccess: result => {
            if (result) onArchitectUpload?.(result);
          },
        },
      );
    }
  };

  if (!canUpload) {
    return null;
  }

  return (
    <Box sx={styles.stack({})}>
      <Box sx={styles.spacedRow}>
        <Box component="span" sx={[styles.caption, styles.wrappingText]}>
          {destinationLabel}
        </Box>
        <Button
          disabled={uploadDisabled}
          size={BUTTON_SIZES.COMPACT}
          variant={BUTTON_VARIANTS.SECONDARY}
          onClick={() => setIsChoosing(true)}
          text={DRIVE_FILE_COPY.CHOOSE_FOLDER}
        />
      </Box>
      {isChoosing && (
        <DriveFolderDialog
          error={null}
          initialPath={path}
          projectId={projectId}
          onConfirm={chooseFolder}
          onClose={() => setIsChoosing(false)}
          title={DRIVE_FILE_COPY.CHOOSE_FOLDER}
          confirmLabel={DRIVE_FILE_COPY.SELECT_FOLDER}
        />
      )}
      <DropZone
        compact
        disabled={uploadDisabled}
        onFilesSelected={uploadFiles}
        title={PROJECT_PAGE_COPY.UPLOAD_TITLE}
        buttonLabel={PROJECT_PAGE_COPY.UPLOAD_BUTTON}
        accept={getUploadAccept(uploadPolicy.data ?? null)}
        description={getUploadDescription(uploadPolicy.data ?? null)}
      />
      {pendingDraft && !retry.isSuccess && (
        <Box sx={styles.row({})}>
          <InlineError message={DRIVE_FILE_COPY.ARCHITECT_DRAFT_PENDING} />
          <Button
            disabled={retry.isPending}
            size={BUTTON_SIZES.COMPACT}
            isLoading={retry.isPending}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={DRIVE_FILE_COPY.ARCHITECT_DRAFT_RETRY}
            onClick={() => retry.mutate({ projectId, input: pendingDraft })}
          />
        </Box>
      )}
      {retry.isError && <InlineError message={getApiErrorMessage(retry.error)} />}
      {uploadMutation.isPending && <LoadingState label={PROJECT_PAGE_STATUS_COPY.UPLOADING} />}
      {uploadMutation.isError && <InlineError message={getApiErrorMessage(uploadMutation.error)} />}
    </Box>
  );
};

export default ProjectDriveUpload;
