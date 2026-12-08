import { Box } from "@mui/material";
import { useRef, useState } from "react";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import { useListSettings } from "../../../hooks/app-setting.hook";
import { getTodayInputValue } from "../../../utilities/task.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import type { IEngineeringFile } from "../../../interfaces/engineering-file.interface";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import {
  sortCaseItems,
  isItemOverdue,
  describeItemMeta,
} from "../../../utilities/case-item.utility";

interface IProjectChecklistProps {
  projectId: string;
  file: IEngineeringFile;
}

const ProjectChecklist = ({ projectId, file }: IProjectChecklistProps) => {
  const styles = usePageStyles();
  const { start, checklist, removeItem } = useEngineeringFile(projectId);
  const lists = useListSettings();
  const today = getTodayInputValue();
  const [text, setText] = useState("");
  const [stage, setStage] = useState("");
  const [due, setDue] = useState("");
  const request = useRef<string | null>(null);
  const task = file.tasks.find(item => item.type === "general");

  if (!task && !file.actions.start) return null;

  return (
    <Box component="section" aria-label="רשימת בדיקה" sx={styles.stack({ gap: "8px" })}>
      <Box component="h3" sx={{ m: 0, fontSize: "1rem" }}>
        רשימת בדיקה
      </Box>
      {task ? (
        <>
          {sortCaseItems(task.checklist).map(item => (
            <Box key={item.id} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckBox
                text={item.text}
                value={item.done}
                disabled={!file.actions.updateChecklist || checklist.isPending}
                onChange={done => checklist.mutate({ taskId: task.id, item: { ...item, done } })}
              />
              {describeItemMeta(item) && (
                <Box
                  component="span"
                  data-overdue={isItemOverdue(item, today)}
                  sx={{
                    fontSize: 12,
                    color: isItemOverdue(item, today) ? "error.main" : "text.secondary",
                    fontWeight: isItemOverdue(item, today) ? 700 : 400,
                  }}
                >
                  {describeItemMeta(item)}
                </Box>
              )}
              {file.actions.updateChecklist && (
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
          {file.actions.updateChecklist && (
            <Box sx={{ display: "grid", gap: 1 }}>
              <Box aria-label="צעדים הבאים" sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
                {lists.nextStepChips.map(chip => (
                  <Button
                    key={chip}
                    text={chip}
                    size="compact"
                    variant={text === chip ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
                    onClick={() => {
                      setText(chip);
                      request.current = null;
                    }}
                  />
                ))}
              </Box>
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
                  title="פריט לבדיקה"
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
                  size="compact"
                  variant="neutral"
                  disabled={!text.trim() || checklist.isPending}
                  onClick={() => {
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
                  }}
                />
              </Box>
            </Box>
          )}
        </>
      ) : (
        <Button
          size="compact"
          variant="neutral"
          text="התחלת רשימת בדיקה"
          disabled={start.isPending}
          onClick={() => start.mutate("general")}
        />
      )}
      {(start.isError || checklist.isError || removeItem.isError) && (
        <InlineError
          message={getApiErrorMessage(start.error ?? checklist.error ?? removeItem.error)}
        />
      )}
    </Box>
  );
};

export default ProjectChecklist;
