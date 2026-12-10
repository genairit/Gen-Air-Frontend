import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../page.style";
import Card from "../../components/Card/Card";
import Chip from "../../components/Chip/Chip";
import Button from "../../components/Button/Button";
import DataTable from "../../components/DataTable/DataTable";
import { TASK_STATUSES } from "../../constants/task.constant";
import { useTasksQuery } from "../../hooks/queries/task.query";
import CardHeader from "../../components/CardHeader/CardHeader";
import type { IApiTask } from "../../interfaces/task.interface";
import { TRACKING_COPY } from "../../constants/tracking.constant";
import InlineError from "../../components/InlineError/InlineError";
import LoadingState from "../../components/LoadingState/LoadingState";
import { TASK_TYPE_LABELS } from "../../constants/task-type.constant";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import TaskStatusChip from "../../components/TaskStatusChip/TaskStatusChip";
import type { IDataTableColumn } from "../../interfaces/data-table.interface";
import type { ITrackingSelection } from "../../interfaces/tracking.interface";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";

interface ITrackingTasksCardProps {
  onClear: () => void;
  selection: ITrackingSelection;
}

const personName = (task: IApiTask) =>
  [task.assignee?.firstName, task.assignee?.lastName].filter(Boolean).join(" ") || "—";

const COLUMNS: IDataTableColumn<IApiTask>[] = [
  {
    id: "type",
    track: "minmax(90px, 0.8fr)",
    header: TRACKING_COPY.TASK_TYPE,
    render: task => <Chip label={TASK_TYPE_LABELS[task.taskType]} />,
  },
  {
    id: "title",
    track: "minmax(180px, 2fr)",
    header: TRACKING_COPY.TASK,
    render: task => task.title,
  },
  {
    id: "project",
    track: "minmax(140px, 1.4fr)",
    header: TRACKING_COPY.TASK_PROJECT,
    render: task => task.project?.name ?? task.customer?.name ?? "—",
  },
  {
    id: "assignee",
    track: "minmax(100px, 0.9fr)",
    header: TRACKING_COPY.TASK_ASSIGNEE,
    render: task => <Box component="b">{personName(task)}</Box>,
  },
  {
    id: "status",
    track: "minmax(110px, 0.9fr)",
    header: TRACKING_COPY.TASK_STATUS,
    render: task => <TaskStatusChip status={task.status} />,
  },
  {
    id: "due",
    track: "minmax(90px, 0.8fr)",
    header: TRACKING_COPY.TASK_DUE,
    render: task => (task.dueDate ? new Date(task.dueDate).toLocaleDateString("he-IL") : ""),
  },
];

/** The open tasks behind one cell of the employee × type table (all open tasks of the employee, or of one type). */
const TrackingTasksCard: FC<ITrackingTasksCardProps> = ({ selection, onClear }) => {
  const styles = usePageStyles();
  const query = useTasksQuery({
    taskType: selection.taskType,
    assigneeId: selection.assigneeId,
    unassigned: selection.assigneeId === null ? true : null,
  });
  const open = (query.data?.pages.flatMap(page => page.items) ?? []).filter(
    task => task.status !== TASK_STATUSES.COMPLETED,
  );

  return (
    <Card gap="12px">
      <CardHeader
        title={TRACKING_COPY.TASKS_TITLE}
        subtitle={TRACKING_COPY.TASKS_HINT}
        action={
          <Button
            onClick={onClear}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={TRACKING_COPY.TASKS_CLEAR}
          />
        }
      />
      {query.isPending && <LoadingState label={TRACKING_COPY.LOADING} />}
      {query.isError && <InlineError message={getApiErrorMessage(query.error)} />}
      {query.isSuccess && (
        <DataTable
          rows={open}
          minWidth={720}
          columns={COLUMNS}
          getRowId={task => task.id}
          footer={
            <Box component="span" sx={styles.caption}>
              {open.length === 0 ? TRACKING_COPY.TASKS_EMPTY : `${open.length} משימות`}
            </Box>
          }
        />
      )}
    </Card>
  );
};

export default TrackingTasksCard;
