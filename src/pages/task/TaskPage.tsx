import TaskView from "./components/TaskView";
import Button from "../../components/Button/Button";
import { ICON_NAMES } from "../../constants/icon.constant";
import { useSessionUser } from "../../store/session.store";
import { TASK_STATUSES } from "../../constants/task.constant";
import { useTaskQuery } from "../../hooks/queries/task.query";
import { TASK_PAGE_COPY } from "../../constants/task.constant";
import { TASK_TYPES } from "../../constants/task-type.constant";
import EmptyState from "../../components/EmptyState/EmptyState";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import QueueQuotationTarget from "./components/QueueQuotationTarget";
import LoadingState from "../../components/LoadingState/LoadingState";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { ROUTE_PARAMS, ROUTE_PATHS } from "../../constants/routes.constant";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";

const TaskPage = () => {
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const sessionUser = useSessionUser();
  const taskId = params[ROUTE_PARAMS.TASK_ID] ?? null;
  const taskQuery = useTaskQuery(taskId);

  const canEdit = hasPermission(sessionUser, PERMISSIONS.TASKS_UPDATE);
  const canAssign = canEdit && hasPermission(sessionUser, PERMISSIONS.TASKS_ASSIGN);
  const canChangeUrgency = hasPermission(sessionUser, PERMISSIONS.TASKS_URGENCY_CHANGE);
  const canClaim = hasPermission(sessionUser, PERMISSIONS.TASKS_CLAIM);
  const canChangeStatus = hasPermission(sessionUser, PERMISSIONS.TASKS_STATUS_UPDATE);

  if (taskQuery.isPending) {
    return <LoadingState label={TASK_PAGE_COPY.LOADING} />;
  }

  if (taskQuery.isError) {
    return (
      <EmptyState
        icon={ICON_NAMES.TASKS}
        title={TASK_PAGE_COPY.NOT_FOUND_TITLE}
        description={getApiErrorMessage(taskQuery.error)}
        action={
          <Button
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={TASK_PAGE_COPY.BACK_TO_TASKS}
            onClick={() => navigate(ROUTE_PATHS.TASKS)}
          />
        }
      />
    );
  }

  const detail = (
    <TaskView
      canEdit={canEdit}
      canClaim={canClaim}
      task={taskQuery.data}
      canAssign={canAssign}
      key={taskQuery.data.id}
      canChangeStatus={canChangeStatus}
      canChangeUrgency={canChangeUrgency}
    />
  );
  if (
    location.state?.taskQueueReturnTo &&
    taskQuery.data.taskType === TASK_TYPES.QUOTATION &&
    taskQuery.data.status !== TASK_STATUSES.WAITING_FOR_RESPONSE &&
    hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_READ)
  ) {
    return (
      <QueueQuotationTarget taskId={taskQuery.data.id} queueState={location.state}>
        {detail}
      </QueueQuotationTarget>
    );
  }
  return detail;
};

export default TaskPage;
