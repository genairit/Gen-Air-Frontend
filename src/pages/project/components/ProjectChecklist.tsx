import { Box } from "@mui/material";
import { useRef, useState } from "react";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useEngineeringFile } from "../../../hooks/engineering-file.hook";
import { CommandIdentityManager } from "../../../managers/command-identity.manager";
import type { IEngineeringFile } from "../../../interfaces/engineering-file.interface";

interface IProjectChecklistProps {
  projectId: string;
  file: IEngineeringFile;
}

const ProjectChecklist = ({ projectId, file }: IProjectChecklistProps) => {
  const styles = usePageStyles();
  const { start, checklist } = useEngineeringFile(projectId);
  const [text, setText] = useState("");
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
          {task.checklist.map(item => (
            <CheckBox
              key={item.id}
              text={item.text}
              value={item.done}
              disabled={!file.actions.updateChecklist || checklist.isPending}
              onChange={done => checklist.mutate({ taskId: task.id, item: { ...item, done } })}
            />
          ))}
          {file.actions.updateChecklist && (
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
      {(start.isError || checklist.isError) && (
        <InlineError message={getApiErrorMessage(start.error ?? checklist.error)} />
      )}
    </Box>
  );
};

export default ProjectChecklist;
