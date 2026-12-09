import {
  useUpdateTaskMutation,
  useUpdateTaskFollowUpMutation,
} from "../../../hooks/mutations/task.mutation";

import type { FC } from "react";
import { useState } from "react";
import TaskFormDialog from "./TaskFormDialog";
import TaskWaitPicker from "./TaskWaitPicker";
import TaskAssignmentCard from "./TaskAssignmentCard";
import type { IEditTaskFormProps } from "./TaskFormPopup";
import InlineError from "../../../components/InlineError/InlineError";
import { useProjectQuery } from "../../../hooks/queries/project.query";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { ITaskFormValues } from "../../../interfaces/task.interface";
import { getTaskEdit, toTaskEditValues } from "../../../utilities/task-form.utility";
import { getTaskLinkName, getFollowUpInputValue } from "../../../utilities/task.utility";
import { NEW_TASK_COPY, TASK_STATUSES, isAwaitingAnswer } from "../../../constants/task.constant";

const EditTaskForm: FC<IEditTaskFormProps> = ({ task, canEdit, canAssign, onClose }) => {
  const [initialValues] = useState(() => toTaskEditValues(task));
  const [values, setValues] = useState(initialValues);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const projectQuery = useProjectQuery(task.projectId);
  const mutation = useUpdateTaskMutation();
  const followUpMutation = useUpdateTaskFollowUpMutation();
  const waiting = isAwaitingAnswer(task.status);
  const [waitingFor, setWaitingFor] = useState(task.waitingFor ?? "");
  const waitChanged = waiting && canEdit && waitingFor.trim() !== (task.waitingFor ?? "");
  const { changes, errors } = getTaskEdit({ values, initialValues, canEdit, canAssign });
  const hasChanges = Object.keys(changes).length > 0 || waitChanged;
  const isPending = mutation.isPending || followUpMutation.isPending;
  const updateValues = (patch: Partial<ITaskFormValues>) =>
    setValues(current => ({ ...current, ...patch }));
  const submit = () => {
    setSubmitAttempted(true);
    if (!hasChanges || isPending || Object.keys(errors).length > 0) {
      return;
    }
    if (waitChanged && !waitingFor.trim()) {
      return;
    }
    const saveFields = () =>
      Object.keys(changes).length > 0
        ? mutation.mutate({ taskId: task.id, payload: changes }, { onSuccess: onClose })
        : onClose();
    if (!waitChanged) {
      saveFields();
      return;
    }
    followUpMutation.mutate(
      {
        taskId: task.id,
        waitingFor: waitingFor.trim(),
        followUpAt: getFollowUpInputValue(task.followUpAt ?? null) + "T12:00:00Z",
        expectedUpdatedAt: task.updatedAt,
      },
      { onSuccess: saveFields },
    );
  };

  return (
    <TaskFormDialog
      values={values}
      onClose={onClose}
      onSubmit={submit}
      isPending={isPending}
      onChange={updateValues}
      canEditContent={canEdit}
      saveDisabled={!hasChanges}
      context={getTaskLinkName(task)}
      title={NEW_TASK_COPY.EDIT_TITLE}
      saveLabel={NEW_TASK_COPY.SAVE_EDIT}
      errors={submitAttempted ? errors : {}}
    >
      <TaskAssignmentCard
        values={values}
        existingTask={task}
        canAssign={canAssign}
        onChange={updateValues}
        project={projectQuery.data ?? null}
        errors={submitAttempted ? errors : {}}
      />
      {waiting && canEdit && (
        <TaskWaitPicker
          value={waitingFor}
          onChange={setWaitingFor}
          taskType={task.taskType}
          isSentForApproval={task.status === TASK_STATUSES.SENT_FOR_APPROVAL}
        />
      )}
      {mutation.isError && <InlineError message={getApiErrorMessage(mutation.error)} />}
      {followUpMutation.isError && (
        <InlineError message={getApiErrorMessage(followUpMutation.error)} />
      )}
    </TaskFormDialog>
  );
};

export default EditTaskForm;
