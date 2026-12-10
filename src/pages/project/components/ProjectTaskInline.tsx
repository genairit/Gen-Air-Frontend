import {
  PROJECT_TASKS_COPY,
  TASK_STATUS_LABELS,
  TASK_STATUS_VALUES,
} from "../../../constants/task.constant";

import {
  sortCaseItems,
  isItemOverdue,
  describeItemMeta,
} from "../../../utilities/case-item.utility";

import {
  useUpdateTaskStatusMutation,
  useUpdateTaskUrgencyMutation,
} from "../../../hooks/mutations/task.mutation";

import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import { useRef, useState, type FC } from "react";
import { Link as RouterLink } from "react-router-dom";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import { buildTaskPath } from "../../../utilities/route.utility";
import { useListSettings } from "../../../hooks/app-setting.hook";
import type { IApiTask } from "../../../interfaces/task.interface";
import { getTodayInputValue } from "../../../utilities/task.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface IProjectTaskInlineProps {
  task: IApiTask;
  canEdit: boolean;
  projectId: string;
  /** Hide the status / urgent buttons and the open link (the task page has its own). */
  checklistOnly?: boolean;
}

/** Inline editor under a task row (prototype tInlHost): status, urgency and the task's own checklist. */
const ProjectTaskInline: FC<IProjectTaskInlineProps> = ({
  task,
  projectId,
  canEdit,
  checklistOnly = false,
}) => {
  const styles = usePageStyles();
  const today = getTodayInputValue();
  const lists = useListSettings();
  const { checklist, removeItem } = useEngineeringFile(projectId, false);
  const status = useUpdateTaskStatusMutation();
  const urgency = useUpdateTaskUrgencyMutation();
  const [text, setText] = useState("");
  const [stage, setStage] = useState("");
  const [due, setDue] = useState("");
  const request = useRef<string | null>(null);
  const items = task.caseChecklist ?? [];
  const error = status.error ?? urgency.error ?? checklist.error ?? removeItem.error;

  const add = () => {
    request.current ??= CommandIdentityManager.create();
    checklist.mutate(
      {
        taskId: task.id,
        item: {
          id: request.current,
          text: text.trim(),
          done: false,
          stage: stage || null,
          due: due || null,
        },
      },
      {
        onSuccess: () => {
          request.current = null;
          setText("");
          setStage("");
          setDue("");
        },
      },
    );
  };

  return (
    <Box role="group" sx={styles.stack({ gap: "10px" })} aria-label={`${task.title} – עריכה מהירה`}>
      {canEdit && !checklistOnly && (
        <Box aria-label="סטטוס" sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
          {TASK_STATUS_VALUES.map(value => (
            <Button
              key={value}
              size="compact"
              disabled={status.isPending}
              text={TASK_STATUS_LABELS[value]}
              variant={task.status === value ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
              onClick={() => {
                if (task.status !== value) status.mutate({ taskId: task.id, status: value });
              }}
            />
          ))}
          <Button
            size="compact"
            disabled={urgency.isPending}
            text={task.isUrgent ? "בטל דחיפות" : "סמן דחוף"}
            variant={task.isUrgent ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
            onClick={() => urgency.mutate({ taskId: task.id, isUrgent: !task.isUrgent })}
          />
        </Box>
      )}
      {!checklistOnly && task.description && <Box component="span">{task.description}</Box>}
      {sortCaseItems(items).map(item => (
        <Box key={item.id} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CheckBox
            text={item.text}
            value={item.done}
            disabled={!canEdit || checklist.isPending}
            onChange={done => checklist.mutate({ taskId: task.id, item: { ...item, done } })}
          />
          {describeItemMeta(item) && (
            <Box
              component="span"
              data-overdue={isItemOverdue(item, today)}
              sx={{
                fontSize: 12,
                color: isItemOverdue(item, today) ? "error.main" : "text.secondary",
              }}
            >
              {describeItemMeta(item)}
            </Box>
          )}
          {canEdit && (
            <Button
              text="הסרה"
              size="compact"
              disabled={removeItem.isPending}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => removeItem.mutate({ taskId: task.id, itemId: item.id })}
            />
          )}
        </Box>
      ))}
      {canEdit && (
        <Box sx={{ display: "grid", gap: 1 }}>
          <Box aria-label="שלב הפריט" sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            {lists.itemStages.map(name => (
              <Button
                key={name}
                text={name}
                size="compact"
                onClick={() => setStage(stage === name ? "" : name)}
                variant={stage === name ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
              />
            ))}
          </Box>
          <Box sx={{ display: "flex", alignItems: "end", flexWrap: "wrap", gap: 1 }}>
            <TextField
              compact
              type="text"
              value={text}
              maxLength={200}
              title="פריט חדש במשימה"
              disabled={checklist.isPending}
              onChange={value => {
                setText(value);
                request.current = null;
              }}
            />
            <TextField
              compact
              value={due}
              onChange={setDue}
              title="תאריך יעד"
              type={FIELD_TYPES.DATE}
              disabled={checklist.isPending}
            />
            <Button
              text="הוספה"
              onClick={add}
              size="compact"
              variant={BUTTON_VARIANTS.NEUTRAL}
              disabled={!text.trim() || checklist.isPending}
            />
          </Box>
        </Box>
      )}
      {!checklistOnly && (
        <Box component={RouterLink} to={buildTaskPath(task.id)}>
          {PROJECT_TASKS_COPY.OPEN_CREATED}
        </Box>
      )}
      {error && <InlineError message={getApiErrorMessage(error)} />}
    </Box>
  );
};

export default ProjectTaskInline;
