import {
  fileAreaStatus,
  quoteActionLabel,
  drawingActionLabel,
} from "../../../utilities/engineering-file.utility";

import { Box } from "@mui/material";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { CASE_MILESTONES } from "../../../constants/engineering-file.constant";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import { buildQuotationPath, buildTaskPath } from "../../../utilities/route.utility";
import { useProjectWorkspaceQuery } from "../../../hooks/project-workspace-query.hook";
import { TASK_TYPE_VALUES, type TaskType } from "../../../constants/task-type.constant";

const AREA: Record<TaskType, string> = {
  quotation: "הצעת מחיר",
  planning: "תוכנית",
  general: "כללי",
};

export default function EngineeringFilePanel({
  projectId,
  canDraw,
}: {
  projectId: string;
  canDraw: boolean;
}) {
  const styles = usePageStyles();
  const navigate = useNavigate();
  const { update } = useProjectWorkspaceQuery();
  const { summary, start, checklist } = useEngineeringFile(projectId);
  const [text, setText] = useState("");
  const request = useRef<string | null>(null);
  const file = summary.data;
  if (summary.isPending) return <LoadingState label="טוען את תיק הטיפול" />;
  if (!file)
    return (
      <>
        <InlineError message={getApiErrorMessage(summary.error)} />
        <Button text="ניסיון נוסף" onClick={() => void summary.refetch()} />
      </>
    );
  const { start: canStart, updateChecklist: canEdit } = file.actions;
  const quote = file.quotation;
  const nextDraw =
    canDraw && (file.drawing !== null || (quote?.accepted === true && file.actions.submitDrawing));
  const quoteTask = file.tasks.find(task => task.type === "quotation");
  const startArea = (type: TaskType) => start.mutate(type);
  const primary = nextDraw
    ? {
        text: drawingActionLabel(
          file.drawing?.status,
          file.actions.submitDrawing,
          file.actions.approveDrawing,
        ),
        run: () => update("tab", "drawings"),
      }
    : quote
      ? {
          text: quoteActionLabel(quote, file.actions.editQuotation, file.actions.approveQuotation),
          run: () => navigate(buildQuotationPath(quote.id)),
        }
      : quoteTask
        ? { text: "המשך טיפול בהצעה", run: () => navigate(buildTaskPath(quoteTask.id)) }
        : canStart
          ? { text: "התחלת עבודה על הצעת מחיר", run: () => startArea("quotation") }
          : null;
  return (
    <Box sx={styles.stack({ gap: "16px" })}>
      <Box sx={styles.spacedRow}>
        <Box>
          <Box component="strong">{CASE_MILESTONES[file.milestone]}</Box>
          <Box sx={styles.caption}>מהנדס/ת מטפל/ת · {file.owner ?? "טרם שויך"}</Box>
        </Box>
        {primary && (
          <Button
            size="compact"
            text={primary.text}
            onClick={primary.run}
            disabled={start.isPending}
          />
        )}
      </Box>
      {start.isError && <InlineError message={getApiErrorMessage(start.error)} />}
      {TASK_TYPE_VALUES.map(type => {
        const task = file.tasks.find(value => value.type === type);
        return (
          <Box
            key={type}
            component="section"
            sx={{ borderBlockStart: "1px solid", borderColor: "divider", paddingBlockStart: 1.5 }}
          >
            <Box sx={styles.spacedRow}>
              <Box>
                <Box component="strong">{AREA[type]}</Box>
                <Box sx={styles.caption}>
                  {[fileAreaStatus(file, type, task), task?.owner].filter(Boolean).join(" · ")}
                </Box>
              </Box>
              {task ? (
                <Button
                  size="compact"
                  variant="neutral"
                  text="פתיחת משימה"
                  ariaLabel={`פתיחת משימת ${AREA[type]}`}
                  onClick={() => navigate(buildTaskPath(task.id))}
                />
              ) : (
                canStart &&
                (type !== "quotation" || quote !== null) && (
                  <Button
                    size="compact"
                    variant="neutral"
                    text="התחלת עבודה"
                    disabled={start.isPending}
                    onClick={() => startArea(type)}
                    ariaLabel={`התחלת עבודה · ${AREA[type]}`}
                  />
                )
              )}
            </Box>
            {type === "quotation" && quote && (
              <Box sx={styles.caption}>
                הצעה {quote.number} · גרסה {quote.version}
                {quote.sent && !quote.accepted && quote.recipient && (
                  <> · נשלחה אל {quote.recipient}</>
                )}
                {quote.sent && !quote.accepted && quote.followUpAt && (
                  <> · מעקב {new Date(quote.followUpAt).toLocaleDateString("he-IL")}</>
                )}
              </Box>
            )}
            {type === "planning" && file.drawing && (
              <Box sx={styles.caption}>תוכנית · גרסה {file.drawing.version}</Box>
            )}
            {task?.waitingFor && <Box>ממתין לתשובת {task.waitingFor}</Box>}
            {task?.followUpAt && (
              <Box>מעקב · {new Date(task.followUpAt).toLocaleDateString("he-IL")}</Box>
            )}
            {type === "general" && task && (
              <Box sx={styles.stack({ gap: "6px" })}>
                {task.checklist.map(item => (
                  <CheckBox
                    key={item.id}
                    text={item.text}
                    value={item.done}
                    disabled={!canEdit || checklist.isPending}
                    onChange={done =>
                      checklist.mutate({ taskId: task.id, item: { ...item, done } })
                    }
                  />
                ))}
                {canEdit && (
                  <Box sx={styles.row({ gap: "8px" })}>
                    <TextField
                      compact
                      type="text"
                      value={text}
                      maxLength={200}
                      title="פריט לבדיקה"
                      disabled={checklist.isPending}
                      onChange={value => {
                        setText(value);
                        request.current = null;
                      }}
                    />
                    <Button
                      text="הוספה"
                      size="compact"
                      variant="neutral"
                      disabled={!text.trim() || checklist.isPending}
                      onClick={() => {
                        request.current ??= CommandIdentityManager.create();
                        checklist.mutate(
                          {
                            taskId: task.id,
                            item: { id: request.current, text: text.trim(), done: false },
                          },
                          {
                            onSuccess: () => {
                              request.current = null;
                              setText("");
                            },
                          },
                        );
                      }}
                    />
                  </Box>
                )}
                {checklist.isError && <InlineError message={getApiErrorMessage(checklist.error)} />}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
