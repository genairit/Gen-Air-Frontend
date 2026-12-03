import type { FC } from "react";
import { Box } from "@mui/material";
import TaskEditButton from "./TaskEditButton";
import TaskLinkCaption from "./TaskLinkCaption";
import Card from "../../../components/Card/Card";
import { TASK_COLUMN_STYLES } from "../columns/task-columns.style";
import type { IApiTask } from "../../../interfaces/task.interface";
import TaskTypeChip from "../../../components/TaskTypeChip/TaskTypeChip";
import TaskStatusChip from "../../../components/TaskStatusChip/TaskStatusChip";
import TaskUrgentChip from "../../../components/TaskUrgentChip/TaskUrgentChip";
import { formatTaskDueShort, formatAssigneeLabel } from "../../../utilities/task.utility";

interface ITaskMobileRowProps {
  task: IApiTask;
  onOpen: (task: IApiTask) => void;
  onEdit: ((task: IApiTask) => void) | null;
}

const TaskMobileRow: FC<ITaskMobileRowProps> = ({ task, onOpen, onEdit }) => (
  <Card gap="10px" padding="16px" ariaLabel={task.title} onClick={() => onOpen(task)}>
    <Box sx={TASK_COLUMN_STYLES.mobileRow}>
      <Box component="b" sx={TASK_COLUMN_STYLES.title}>
        {task.title}
      </Box>
      <TaskTypeChip taskType={task.taskType} />
      {task.isUrgent && <TaskUrgentChip />}
    </Box>
    <TaskLinkCaption task={task} />
    <Box sx={TASK_COLUMN_STYLES.mobileRow}>
      <TaskStatusChip status={task.queueQuotation?.status ?? task.status} />
      <Box component="span" sx={TASK_COLUMN_STYLES.caption}>
        {`${formatAssigneeLabel(task)} · ${formatTaskDueShort(task)}`}
      </Box>
      {onEdit && <TaskEditButton task={task} onEdit={onEdit} />}
    </Box>
  </Card>
);

export default TaskMobileRow;
