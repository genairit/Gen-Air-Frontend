import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import { useTaskQuery } from "../../../hooks/queries/task.query";
import type { IApiTask } from "../../../interfaces/task.interface";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { getTodayInputValue, toDateInputValue } from "../../../utilities/task.utility";
import { useUpdateTaskFollowUpMutation } from "../../../hooks/mutations/task.mutation";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const TaskFollowUp = ({ task, canEdit }: { task: IApiTask; canEdit: boolean }) => {
  const styles = usePageStyles();
  const [edit, setEdit] = useState<{ waitingFor: string; date: string; version: string } | null>(
    null,
  );
  const mutation = useUpdateTaskFollowUpMutation();
  const query = useTaskQuery(task.id);
  const date = toDateInputValue(task.followUpAt ?? null);
  const startEdit = () => {
    mutation.reset();
    setEdit({ waitingFor: task.waitingFor ?? "", date, version: task.updatedAt });
  };
  const save = () => {
    if (!edit || !edit.date || !edit.waitingFor.trim()) return;
    mutation.mutate(
      {
        taskId: task.id,
        waitingFor: edit.waitingFor.trim(),
        followUpAt: edit.date + "T12:00:00Z",
        expectedUpdatedAt: edit.version,
      },
      { onSuccess: () => setEdit(null) },
    );
  };
  if (!edit)
    return (
      <Card ariaLabel="מעקב אחר תשובה">
        <Box component="strong">מעקב אחר תשובה</Box>
        <Box component="span">
          {task.waitingFor || "טרם נבחר גורם משיב"}
          {date && ` · מעקב ${date}`}
        </Box>
        {canEdit && <Button text="עדכון מעקב" onClick={startEdit} />}
      </Card>
    );
  return (
    <Card ariaLabel="עדכון מעקב">
      <Box sx={styles.grid({ minColumnWidth: 200, gap: "12px" })}>
        <TextField
          isRequired
          maxLength={200}
          type={FIELD_TYPES.TEXT}
          value={edit.waitingFor}
          title="ממי ממתינים לתשובה?"
          onChange={waitingFor => setEdit({ ...edit, waitingFor })}
        />
        <TextField
          isRequired
          value={edit.date}
          title="תאריך מעקב"
          type={FIELD_TYPES.DATE}
          onChange={date => setEdit({ ...edit, date })}
          slotProps={{ htmlInput: { min: getTodayInputValue() } }}
        />
      </Box>
      <Box sx={styles.row({ gap: "8px" })}>
        <Button
          onClick={save}
          text="שמירת מעקב"
          disabled={
            !edit.waitingFor.trim() ||
            !edit.date ||
            edit.date < getTodayInputValue() ||
            mutation.isPending
          }
        />
        <Button text="ביטול" onClick={() => setEdit(null)} disabled={mutation.isPending} />
      </Box>
      {mutation.error && <InlineError message={getApiErrorMessage(mutation.error)} />}
      {mutation.isError && (
        <Button
          text="טעינת הגרסה האחרונה"
          onClick={async () => {
            const latest = await query.refetch();
            if (latest.data)
              setEdit({
                waitingFor: latest.data.waitingFor ?? "",
                date: toDateInputValue(latest.data.followUpAt ?? null),
                version: latest.data.updatedAt,
              });
          }}
        />
      )}
    </Card>
  );
};
export default TaskFollowUp;
