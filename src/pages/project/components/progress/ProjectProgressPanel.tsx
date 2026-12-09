import type { FC } from "react";
import { Box, Link } from "@mui/material";
import Chip from "../../../../components/Chip/Chip";
import Card from "../../../../components/Card/Card";
import { Link as RouterLink } from "react-router-dom";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import DataTable from "../../../../components/DataTable/DataTable";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import EmptyState from "../../../../components/EmptyState/EmptyState";
import InlineError from "../../../../components/InlineError/InlineError";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { PROGRESS_COPY } from "../../../../constants/project-progress.constant";
import TaskStatusChip from "../../../../components/TaskStatusChip/TaskStatusChip";
import { executionRowLabel } from "../../../../utilities/project-execution.utility";
import type { IDataTableColumn } from "../../../../interfaces/data-table.interface";
import { buildTaskPath, buildProjectPath } from "../../../../utilities/route.utility";
import type { IProgressRow } from "../../../../interfaces/project-progress.interface";
import { TASK_TYPE_LABELS, type TaskType } from "../../../../constants/task-type.constant";
import { useProjectProgressQuery } from "../../../../hooks/queries/project-progress.query";

interface IProjectProgressPanelProps {
  projectId: string;
}

const typeLabel = (taskType: string) => TASK_TYPE_LABELS[taskType as TaskType] ?? taskType;

const columns: IDataTableColumn<IProgressRow>[] = [
  {
    id: "apartment",
    header: PROGRESS_COPY.APARTMENT,
    track: "minmax(140px, 0.8fr)",
    render: row => (
      <Box sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <Link underline="hover" component={RouterLink} to={buildProjectPath(row.projectId)}>
          <Box component="b">{executionRowLabel(row)}</Box>
        </Link>
        {row.taskCount > 1 && <Box component="span">{PROGRESS_COPY.TASK_COUNT(row.taskCount)}</Box>}
      </Box>
    ),
  },
  {
    id: "type",
    header: PROGRESS_COPY.TYPE,
    track: "minmax(100px, 0.5fr)",
    render: row => (row.latest ? typeLabel(row.latest.taskType) : null),
  },
  {
    id: "last",
    header: PROGRESS_COPY.LAST_TASK,
    track: "minmax(200px, 1.6fr)",
    render: row => row.latest?.title ?? PROGRESS_COPY.NO_TASKS,
  },
  {
    id: "status",
    header: PROGRESS_COPY.STATUS,
    track: "minmax(130px, 0.7fr)",
    render: row => (row.latest ? <TaskStatusChip status={row.latest.status} /> : null),
  },
  {
    id: "date",
    header: PROGRESS_COPY.DATE,
    track: "minmax(100px, 0.5fr)",
    render: row => (row.latest ? new Date(row.latest.updatedAt).toLocaleDateString("he-IL") : null),
  },
  {
    id: "handler",
    header: PROGRESS_COPY.HANDLER,
    track: "minmax(110px, 0.6fr)",
    render: row => row.latest?.assignee ?? null,
  },
];

/** Progress tab of a building: the last task of every apartment and the project's open tasks. */
const ProjectProgressPanel: FC<IProjectProgressPanelProps> = ({ projectId }) => {
  const query = useProjectProgressQuery(projectId);

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <InlineError message={PROGRESS_COPY.LOAD_ERROR} />;
  const { rows, openTasks, openTaskCount } = query.data;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <Card>
        <CardHeader
          badge={String(rows.length)}
          title={PROGRESS_COPY.TITLE}
          subtitle={PROGRESS_COPY.HINT}
        />
        {rows.length === 0 ? (
          <EmptyState
            icon={ICON_NAMES.BUILDING}
            title={PROGRESS_COPY.EMPTY}
            description={PROGRESS_COPY.EMPTY_HINT}
          />
        ) : (
          <DataTable
            rows={rows}
            minWidth={820}
            columns={columns}
            getRowId={row => row.projectId}
            ariaLabel={PROGRESS_COPY.TITLE}
          />
        )}
      </Card>
      <Card>
        <CardHeader badge={String(openTaskCount)} title={PROGRESS_COPY.OPEN_TITLE} />
        {openTasks.length === 0 ? (
          <Box component="p">{PROGRESS_COPY.OPEN_EMPTY}</Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {openTasks.map(task => (
              <Box
                key={task.id}
                sx={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}
              >
                <TaskStatusChip status={task.status} />
                <Link underline="hover" component={RouterLink} to={buildTaskPath(task.id)}>
                  {task.title}
                </Link>
                <Chip label={typeLabel(task.taskType)} />
                <Box component="span">{task.projectName}</Box>
                {task.assignee && <Box component="span">{task.assignee}</Box>}
              </Box>
            ))}
            {openTaskCount > openTasks.length && (
              <Box component="p">{PROGRESS_COPY.MORE(openTaskCount - openTasks.length)}</Box>
            )}
          </Box>
        )}
      </Card>
    </Box>
  );
};

export default ProjectProgressPanel;
