import {
  type TaskType,
  TASK_TYPE_LABELS,
  TASK_TYPE_VALUES,
} from "../../constants/task-type.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Chip from "../../components/Chip/Chip";
import TrackingMoreCard from "./TrackingMoreCard";
import TrackingTasksCard from "./TrackingTasksCard";
import { TRACKING_STYLES } from "./TrackingPage.style";
import { ICON_NAMES } from "../../constants/icon.constant";
import TextField from "../../components/TextField/TextField";
import DataTable from "../../components/DataTable/DataTable";
import EmptyState from "../../components/EmptyState/EmptyState";
import { toEmployeeRows } from "../../utilities/tracking.utility";
import InlineError from "../../components/InlineError/InlineError";
import LoadingState from "../../components/LoadingState/LoadingState";
import { useTrackingQuery } from "../../hooks/queries/tracking.query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { QUOTATION_STATUS_LABELS } from "../../constants/quotation.constant";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import { FIELD_TYPES } from "../../components/TextField/constants/textfield.constants";
import { TRACKING_COPY, TRACKING_TABLE_MIN_WIDTH } from "../../constants/tracking.constant";
import type { ITrackingSelection, ITrackingEmployeeRow } from "../../interfaces/tracking.interface";

const statusLabel = (status: string): string =>
  Object.entries(QUOTATION_STATUS_LABELS).find(([key]) => key === status)?.[1] ?? status;

const TrackingPage = () => {
  const styles = usePageStyles();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const query = useTrackingQuery({ from, to });
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState<ITrackingSelection | null>(null);

  if (query.isPending) return <LoadingState label={TRACKING_COPY.LOADING} />;
  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;

  const needle = search.trim().toLocaleLowerCase("he");
  const allRows = toEmployeeRows(query.data.tasks);
  const rows = needle
    ? allRows.filter(row => row.name.toLocaleLowerCase("he").includes(needle))
    : allRows;
  if (allRows.length === 0 && query.data.quotations.length === 0) {
    return (
      <EmptyState
        icon={ICON_NAMES.TASKS}
        title={TRACKING_COPY.EMPTY_TITLE}
        description={TRACKING_COPY.EMPTY_DESCRIPTION}
      />
    );
  }

  const count = (value: number | undefined, pick?: ITrackingSelection) =>
    value && pick ? (
      <Box component="button" sx={TRACKING_STYLES.cell} onClick={() => setSelection(pick)}>
        {value}
      </Box>
    ) : (
      <Box component="span" sx={value ? undefined : TRACKING_STYLES.zero}>
        {value ?? "–"}
      </Box>
    );
  const assigneeOf = (row: ITrackingEmployeeRow) => (row.id === "none" ? null : row.id);

  const typeColumns = TASK_TYPE_VALUES.map(
    (type: TaskType): IDataTableColumn<ITrackingEmployeeRow> => ({
      id: type,
      track: "minmax(70px, 0.7fr)",
      header: TASK_TYPE_LABELS[type],
      render: row => count(row.byType[type], { assigneeId: assigneeOf(row), taskType: type }),
    }),
  );

  const columns: IDataTableColumn<ITrackingEmployeeRow>[] = [
    {
      id: "employee",
      track: "minmax(140px, 1.6fr)",
      header: TRACKING_COPY.EMPLOYEE,
      render: row => row.name,
    },
    {
      id: "total",
      track: "minmax(70px, 0.7fr)",
      header: TRACKING_COPY.TOTAL,
      render: row => count(row.total, { assigneeId: assigneeOf(row), taskType: null }),
    },
    {
      id: "urgent",
      track: "minmax(70px, 0.7fr)",
      header: TRACKING_COPY.URGENT,
      render: row => (row.urgent ? <Chip variant="alert" label={String(row.urgent)} /> : count(0)),
    },
    ...typeColumns,
  ];

  const toolbar = (
    <Box sx={styles.stack({ gap: "8px" })}>
      <TextField
        compact
        value={search}
        onChange={setSearch}
        type={FIELD_TYPES.SEARCH}
        startIcon={ICON_NAMES.SEARCH}
        placeholder={TRACKING_COPY.SEARCH_PLACEHOLDER}
      />
      <Box sx={styles.row({ gap: "8px" })}>
        <TextField
          compact
          value={from}
          onChange={setFrom}
          type={FIELD_TYPES.DATE}
          label={TRACKING_COPY.FROM}
        />
        <TextField
          compact
          value={to}
          onChange={setTo}
          type={FIELD_TYPES.DATE}
          label={TRACKING_COPY.TO}
        />
      </Box>
      <Box component="span" sx={styles.caption}>
        {TRACKING_COPY.QUOTATIONS}
      </Box>
      <Box sx={TRACKING_STYLES.chips}>
        {query.data.quotations.map(row => (
          <Chip
            variant="inset"
            key={row.status}
            label={`${statusLabel(row.status)} · ${row.count}`}
          />
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={styles.stack({ gap: "16px" })}>
      <DataTable
        rows={rows}
        columns={columns}
        toolbar={toolbar}
        getRowId={row => row.id}
        minWidth={TRACKING_TABLE_MIN_WIDTH}
        footer={
          <Box component="span" sx={styles.caption}>
            {TRACKING_COPY.FOOTER}
          </Box>
        }
      />
      {selection && <TrackingTasksCard selection={selection} onClear={() => setSelection(null)} />}
      <TrackingMoreCard tracking={query.data} />
    </Box>
  );
};

export default TrackingPage;
