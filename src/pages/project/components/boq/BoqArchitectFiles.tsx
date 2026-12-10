import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../../../components/Button/Button";
import DropZone from "../../../../components/DropZone/DropZone";
import { useSessionUser } from "../../../../store/session.store";
import { CHIP_VARIANTS } from "../../../../constants/chip.constant";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { QUERY_KEYS } from "../../../../constants/query-key.constant";
import { PERMISSIONS } from "../../../../constants/permission.constant";
import { hasPermission } from "../../../../utilities/permission.utility";
import InlineError from "../../../../components/InlineError/InlineError";
import NoticeBanner from "../../../../components/NoticeBanner/NoticeBanner";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { BOQ_FILES_COPY } from "../../../../constants/boq-estimate.constant";
import type { TArchitectFileKind } from "../../../../interfaces/boq-estimate.interface";
import { useBoqArchitectFilesQuery } from "../../../../hooks/queries/boq-estimate.query";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { useUploadProjectFilesMutation } from "../../../../hooks/mutations/project.mutation";
import { NOTICE_VARIANTS } from "../../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IBoqArchitectFilesProps {
  projectId: string;
  estimateId: string;
}

const KIND_LABELS: Record<TArchitectFileKind, string> = {
  pdf: BOQ_FILES_COPY.PDF,
  image: BOQ_FILES_COPY.IMAGE,
  dwg: BOQ_FILES_COPY.DWG,
  other: BOQ_FILES_COPY.OTHER,
};
const UPLOAD_ACCEPT = ".pdf,application/pdf,image/*,.dwg,.dxf";

/** The "חומר מהאדריכל" tab: every file in the project's architect folder (sub-folders included), with upload. */
const BoqArchitectFiles: FC<IBoqArchitectFilesProps> = ({ projectId, estimateId }) => {
  const client = useQueryClient();
  const query = useBoqArchitectFilesQuery(estimateId);
  const upload = useUploadProjectFilesMutation();
  const canUpload = hasPermission(useSessionUser(), PERMISSIONS.DRIVE_UPLOAD);
  const refresh = () =>
    client.invalidateQueries({ queryKey: QUERY_KEYS.boqArchitectFiles(estimateId) });

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <InlineError message={BOQ_FILES_COPY.LOAD_ERROR} />;
  const { folderId, files, dwg } = query.data;

  return (
    <Card>
      <CardHeader
        title={BOQ_FILES_COPY.TITLE}
        action={
          <Button
            text={BOQ_FILES_COPY.REFRESH}
            variant={BUTTON_VARIANTS.NEUTRAL}
            disabled={query.isFetching}
            onClick={() => void refresh()}
          />
        }
      />
      <Box component="span">{BOQ_FILES_COPY.HINT}</Box>
      {!folderId && <InlineError message={BOQ_FILES_COPY.NO_FOLDER} />}
      {folderId && canUpload && (
        <DropZone
          compact
          accept={UPLOAD_ACCEPT}
          disabled={upload.isPending}
          title={BOQ_FILES_COPY.UPLOAD}
          description={BOQ_FILES_COPY.HINT}
          buttonLabel={BOQ_FILES_COPY.UPLOAD}
          onFilesSelected={selected =>
            upload.mutate(
              { projectId, files: selected, folderId },
              { onSuccess: () => void refresh() },
            )
          }
        />
      )}
      {upload.isError && <InlineError message={BOQ_FILES_COPY.UPLOAD_ERROR} />}
      {dwg.length > 0 && (
        <NoticeBanner
          lines={[dwg.join(", ")]}
          variant={NOTICE_VARIANTS.warning}
          title={`${dwg.length} ${BOQ_FILES_COPY.DWG_WARNING}`}
        />
      )}
      {folderId && files.length === 0 && <Box component="span">{BOQ_FILES_COPY.EMPTY}</Box>}
      {files.map(file => (
        <Box
          key={file.id}
          sx={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}
        >
          <Chip
            label={KIND_LABELS[file.kind]}
            variant={file.kind === "pdf" ? CHIP_VARIANTS.INFO : CHIP_VARIANTS.INSET}
          />
          <Box dir="auto" component="a" href={file.url} target="_blank" rel="noopener noreferrer">
            {file.path ? `${file.path} / ${file.title}` : file.title}
          </Box>
          {file.modified && (
            <Box component="span">{new Date(file.modified).toLocaleDateString("he-IL")}</Box>
          )}
        </Box>
      ))}
      <NoticeBanner variant={NOTICE_VARIANTS.info} title={BOQ_FILES_COPY.READ_NOTE} />
    </Card>
  );
};

export default BoqArchitectFiles;
