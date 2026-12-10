import {
  nextMarkState,
  stageMarksInput,
  isStageComplete,
  executionProgress,
  executionRowLabel,
} from "../../../../utilities/project-execution.utility";

import {
  EXECUTION_COPY,
  EXECUTION_MARK_STATES,
} from "../../../../constants/project-execution.constant";

import type {
  IExecutionRow,
  IExecutionStage,
  IProjectExecution,
} from "../../../../interfaces/project-execution.interface";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import { useState, type FC } from "react";
import { Box, Tooltip } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import Chip from "../../../../components/Chip/Chip";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import DataTable from "../../../../components/DataTable/DataTable";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import EmptyState from "../../../../components/EmptyState/EmptyState";
import InlineError from "../../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { FileDownloadManager } from "../../../../managers/file-download.manager";
import type { IDataTableColumn } from "../../../../interfaces/data-table.interface";
import { projectExecutionService } from "../../../../services/project-execution.service";
import { useExecutionMarksMutation } from "../../../../hooks/queries/project-execution.query";

interface IExecutionMatrixProps {
  projectId: string;
  execution: IProjectExecution;
}

const itemVariant = (state: string | undefined) => {
  if (state === EXECUTION_MARK_STATES.DONE) return BUTTON_VARIANTS.PRIMARY;
  return state ? BUTTON_VARIANTS.NEUTRAL : BUTTON_VARIANTS.DASHED;
};

const markTitle = (row: IExecutionRow, itemKey: string) => {
  const mark = row.marks[itemKey];
  if (!mark) return EXECUTION_COPY.NOT_MARKED;
  const state =
    mark.state === EXECUTION_MARK_STATES.DONE ? EXECUTION_COPY.DONE : EXECUTION_COPY.NOT_RELEVANT;
  return `${state} · ${mark.by} · ${new Date(mark.at).toLocaleString("he-IL")}`;
};

const ExecutionMatrix: FC<IExecutionMatrixProps> = ({ projectId, execution }) => {
  const styles = usePageStyles();
  const [exportFailed, setExportFailed] = useState(false);
  const mutation = useExecutionMarksMutation(projectId);
  const { canMark } = execution;

  const stageCell = (row: IExecutionRow, stage: IExecutionStage) => (
    <Box sx={styles.row({ gap: "4px" })}>
      {stage.items.map(item => (
        <Tooltip key={item.key} title={markTitle(row, item.key)}>
          <Box component="span">
            <Button
              text={item.label}
              size={BUTTON_SIZES.COMPACT}
              disabled={!canMark || mutation.isPending}
              variant={itemVariant(row.marks[item.key]?.state)}
              ariaLabel={`${item.label}: ${markTitle(row, item.key)}`}
              onClick={() =>
                mutation.mutate({
                  rowId: row.projectId,
                  input: { itemKeys: [item.key], state: nextMarkState(row.marks[item.key]?.state) },
                })
              }
            />
          </Box>
        </Tooltip>
      ))}
      <Button
        size={BUTTON_SIZES.COMPACT}
        text={EXECUTION_COPY.ALL_STAGE}
        disabled={!canMark || mutation.isPending}
        variant={
          isStageComplete(row.marks, stage) ? BUTTON_VARIANTS.PRESSED : BUTTON_VARIANTS.SECONDARY
        }
        onClick={() => {
          const input = stageMarksInput(row.marks, stage);
          if (input) mutation.mutate({ rowId: row.projectId, input });
        }}
      />
    </Box>
  );

  const columns: IDataTableColumn<IExecutionRow>[] = [
    {
      id: "apartment",
      header: EXECUTION_COPY.APARTMENT,
      track: "minmax(130px, 0.8fr)",
      render: row => (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
          <Box component="b">{executionRowLabel(row)}</Box>
          <Chip label={`${executionProgress(row.marks, execution.stages)}%`} />
        </Box>
      ),
    },
    ...execution.stages.map(stage => ({
      id: stage.id,
      header: `${stage.name} ${stage.pct}%`,
      track: "minmax(190px, 1.4fr)",
      render: (row: IExecutionRow) => stageCell(row, stage),
    })),
  ];

  return (
    <Card>
      <CardHeader title={EXECUTION_COPY.TITLE} subtitle={EXECUTION_COPY.HINT} />
      {execution.rows.length > 0 && (
        <Button
          size={BUTTON_SIZES.COMPACT}
          text={EXECUTION_COPY.EXPORT}
          variant={BUTTON_VARIANTS.SECONDARY}
          onClick={() => {
            setExportFailed(false);
            projectExecutionService
              .export(projectId)
              .then(blob =>
                FileDownloadManager.download(blob, `${EXECUTION_COPY.EXPORT_FILE}.xlsx`),
              )
              .catch(() => setExportFailed(true));
          }}
        />
      )}
      {exportFailed && <InlineError message={EXECUTION_COPY.EXPORT_ERROR} />}
      {mutation.isError && <InlineError message={getApiErrorMessage(mutation.error)} />}
      {execution.rows.length === 0 ? (
        <EmptyState
          icon={ICON_NAMES.BUILDING}
          title={EXECUTION_COPY.EMPTY}
          description={EXECUTION_COPY.EMPTY_HINT}
        />
      ) : (
        <DataTable
          minWidth={1100}
          columns={columns}
          rows={execution.rows}
          getRowId={row => row.projectId}
          ariaLabel={EXECUTION_COPY.TITLE}
        />
      )}
    </Card>
  );
};

export default ExecutionMatrix;
