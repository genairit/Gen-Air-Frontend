import {
  isTaskOverdue,
  getTaskCustomer,
  formatTaskDueLabel,
  formatAssigneeLabel,
} from "../../../utilities/task.utility";

import {
  type TaskType,
  TASK_TYPE_LABELS,
  isProtectedTaskType,
  TASK_TYPE_PICK_VALUES,
} from "../../../constants/task-type.constant";

import { Box, Link } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import ProjectTaskInline from "./ProjectTaskInline";
import Button from "../../../components/Button/Button";
import { theme } from "../../../constants/theme.constants";
import { type FC, useState, type MouseEvent } from "react";
import { useSessionUser } from "../../../store/session.store";
import { buildTaskPath } from "../../../utilities/route.utility";
import NextPage from "../../../components/ScrollingList/NextPage";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import ChoiceMenu from "../../../components/ChoiceMenu/ChoiceMenu";
import type { IApiTask } from "../../../interfaces/task.interface";
import TaskEditButton from "../../tasks/components/TaskEditButton";
import { SURFACE_DEPTHS } from "../../../constants/surface.constant";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import TaskFormPopup from "../../task-form/components/TaskFormPopup";
import { getTaskEditButtonId } from "../../../utilities/task.utility";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import TaskTypeChip from "../../../components/TaskTypeChip/TaskTypeChip";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { TASK_COLUMN_STYLES } from "../../tasks/columns/task-columns.style";
import TaskStatusChip from "../../../components/TaskStatusChip/TaskStatusChip";
import TaskUrgentChip from "../../../components/TaskUrgentChip/TaskUrgentChip";
import FolderAccordion from "../../../components/FolderAccordion/FolderAccordion";
import { PROJECT_TASKS_COPY, TASK_STATUSES } from "../../../constants/task.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { useTasksQuery, useProjectProtectedTasksQuery } from "../../../hooks/queries/task.query";

const toggleSet = (set: ReadonlySet<string>, id: string): ReadonlySet<string> => {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
};

interface IProjectTasksCardProps {
  project: IApiProject;
}

const ProjectTasksCard: FC<IProjectTasksCardProps> = ({ project }) => {
  const projectId = project.id;
  const [editingTask, setEditingTask] = useState<IApiTask | null>(null);
  const [creatingType, setCreatingType] = useState<TaskType | null>(null);
  const [createdTaskId, setCreatedTaskId] = useState<string | null>(null);
  const styles = usePageStyles();
  const navigate = useNavigate();
  const sessionUser = useSessionUser();
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const canEdit = hasPermission(sessionUser, PERMISSIONS.TASKS_UPDATE);
  const canAssign = hasPermission(sessionUser, PERMISSIONS.TASKS_ASSIGN);
  const isManager = hasPermission(sessionUser, PERMISSIONS.TASKS_CREATE);
  const tasksQuery = useTasksQuery({ projectId });
  const slotsQuery = useProjectProtectedTasksQuery(isManager ? projectId : null);

  const tasks = (tasksQuery.data?.pages ?? []).flatMap(page => page.items);
  const isEmpty = tasksQuery.isSuccess && tasks.length === 0;
  const openTasks = tasks.filter(task => task.status !== TASK_STATUSES.COMPLETED);
  const doneTasks = tasks.filter(task => task.status === TASK_STATUSES.COMPLETED);

  const renderTask = (task: IApiTask) => (
    <Box key={task.id}>
      <Card
        gap="8px"
        padding="9px 12px"
        ariaLabel={task.title}
        depth={SURFACE_DEPTHS.INSET}
        onClick={() => navigate(buildTaskPath(task.id))}
        sx={{
          boxShadow: "none",
          borderRadius: 0,
          border: 0,
          borderBottom: `1px solid ${theme.glass.border}`,
        }}
      >
        <Box sx={TASK_COLUMN_STYLES.projectRow}>
          <Box sx={[TASK_COLUMN_STYLES.cell, TASK_COLUMN_STYLES.projectTaskName]}>
            <Box component="b" sx={TASK_COLUMN_STYLES.title}>
              {task.title}
            </Box>
            <Box component="span" sx={TASK_COLUMN_STYLES.caption}>
              {getTaskCustomer(task)?.name}
            </Box>
          </Box>
          <Box sx={styles.row({ gap: "8px" })}>
            <TaskTypeChip taskType={task.taskType} />
            <TaskStatusChip status={task.status} />
            {task.isUrgent && <TaskUrgentChip />}
          </Box>
          <Box component="span" sx={TASK_COLUMN_STYLES.assigneeName(!task.assignee)}>
            {formatAssigneeLabel(task)}
          </Box>
          <Box component="span" sx={TASK_COLUMN_STYLES.due(isTaskOverdue(task))}>
            {formatTaskDueLabel(task)}
          </Box>
          {canEdit && (
            <Box sx={TASK_COLUMN_STYLES.projectTaskEdit}>
              <Button
                size="compact"
                variant={BUTTON_VARIANTS.NEUTRAL}
                text={expanded.has(task.id) ? "−" : "+"}
                ariaLabel={`${PROJECT_TASKS_COPY.EXPAND}: ${task.title}`}
                onClick={(event: MouseEvent<HTMLButtonElement>) => {
                  event.stopPropagation();
                  setExpanded(current => toggleSet(current, task.id));
                }}
              />
              <TaskEditButton task={task} onEdit={setEditingTask} />
            </Box>
          )}
        </Box>
      </Card>
      {expanded.has(task.id) && (
        <Box sx={{ padding: "8px 12px 12px" }}>
          <ProjectTaskInline task={task} canEdit={canEdit} projectId={projectId} />
        </Box>
      )}
    </Box>
  );

  const chooseType = (taskType: TaskType) => {
    setMenuAnchor(null);
    const slot = slotsQuery.data?.find(item => item.taskType === taskType);
    if (slot?.available) {
      navigate(buildTaskPath(slot.id));
      return;
    }
    setCreatedTaskId(null);
    setCreatingType(taskType);
  };
  const finishCreation = (taskId: string) => {
    setCreatedTaskId(taskId);
    setCreatingType(null);
  };
  const taskTypeOptions = TASK_TYPE_PICK_VALUES.map(taskType => {
    const isProtected = isProtectedTaskType(taskType);
    const slot = slotsQuery.data?.find(item => item.taskType === taskType);
    const disabled =
      isProtected && (slotsQuery.isPending || slotsQuery.isError || slot?.available === false);
    const actionCopy = slot?.available
      ? PROJECT_TASKS_COPY.OPEN_EXISTING
      : PROJECT_TASKS_COPY.CREATE_TASK;
    return {
      id: taskType,
      onSelect: () => chooseType(taskType),
      label: TASK_TYPE_LABELS[taskType],
      disabled,
      description: slot?.available === false ? PROJECT_TASKS_COPY.EXISTING_UNAVAILABLE : actionCopy,
    };
  });

  const action = isManager ? (
    <>
      <Button
        size="compact"
        variant={BUTTON_VARIANTS.NEUTRAL}
        text={PROJECT_TASKS_COPY.NEW_TASK}
        onClick={(event: MouseEvent<HTMLButtonElement>) => setMenuAnchor(event.currentTarget)}
      />
      <ChoiceMenu
        anchorEl={menuAnchor}
        options={taskTypeOptions}
        onClose={() => setMenuAnchor(null)}
        title={PROJECT_TASKS_COPY.CHOOSE_TYPE}
      />
    </>
  ) : null;

  return (
    <Card gap="4px" ariaLabel={PROJECT_TASKS_COPY.TITLE}>
      <CardHeader action={action} title={PROJECT_TASKS_COPY.TITLE} />
      {isManager && creatingType !== null && (
        <TaskFormPopup
          mode="create"
          project={project}
          onCreated={finishCreation}
          initialTaskType={creatingType}
          onClose={() => setCreatingType(null)}
        />
      )}
      {canEdit && editingTask && (
        <TaskFormPopup
          mode="edit"
          canEdit={canEdit}
          task={editingTask}
          canAssign={canAssign}
          onClose={() => setEditingTask(null)}
          returnFocusId={getTaskEditButtonId(editingTask.id)}
        />
      )}
      {createdTaskId && (
        <Box role="status" sx={styles.row({ gap: "8px" })}>
          {PROJECT_TASKS_COPY.CREATED}
          <Link component={RouterLink} to={buildTaskPath(createdTaskId)}>
            {PROJECT_TASKS_COPY.OPEN_CREATED}
          </Link>
        </Box>
      )}
      {tasksQuery.isPending && <LoadingState label={PROJECT_TASKS_COPY.TITLE} />}
      {tasksQuery.isError && <InlineError message={getApiErrorMessage(tasksQuery.error)} />}
      {openTasks.map(renderTask)}
      {doneTasks.length > 0 && (
        <FolderAccordion
          isExpanded={archiveOpen}
          title={PROJECT_TASKS_COPY.ARCHIVE}
          onToggle={() => setArchiveOpen(open => !open)}
          caption={`${doneTasks.length} ${PROJECT_TASKS_COPY.ARCHIVE_COUNT}`}
        >
          {doneTasks.map(renderTask)}
        </FolderAccordion>
      )}
      <NextPage query={tasksQuery} />
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_TASKS_COPY.EMPTY}
        </Box>
      )}
    </Card>
  );
};

export default ProjectTasksCard;
