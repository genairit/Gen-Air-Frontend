import type { FC } from "react";
import { Box } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { TASK_COLUMN_STYLES } from "../task-columns.style";
import TaskLinkCaption from "../../components/TaskLinkCaption";
import type { IApiTask } from "../../../../interfaces/task.interface";
import TaskTypeChip from "../../../../components/TaskTypeChip/TaskTypeChip";

interface ITaskTitleCellProps {
  path: string;
  task: IApiTask;
}

const TaskTitleCell: FC<ITaskTitleCellProps> = ({ task, path }) => {
  const location = useLocation();
  return (
    <Box sx={TASK_COLUMN_STYLES.cell}>
      <Box
        to={path}
        component={Link}
        onClick={event => event.stopPropagation()}
        state={{ taskQueueReturnTo: location.pathname + location.search }}
        sx={{
          ...TASK_COLUMN_STYLES.title,
          color: "inherit",
          textDecoration: "none",
          "&:hover, &:focus-visible": { textDecoration: "underline" },
        }}
      >
        {task.title}
      </Box>
      <TaskTypeChip taskType={task.taskType} />
      <TaskLinkCaption task={task} />
    </Box>
  );
};

export default TaskTitleCell;
