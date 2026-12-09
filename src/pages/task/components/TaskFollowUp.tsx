import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { useState } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import { useTaskQuery } from "../../../hooks/queries/task.query";
import type { IApiTask } from "../../../interfaces/task.interface";
import { WAIT_WHO_CHOICES } from "../../../constants/task.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { waitWhoNames } from "../../../utilities/user-profile.utility";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useFlaggedPeopleQuery } from "../../../hooks/queries/user-profile.query";
import { getTodayInputValue, toDateInputValue } from "../../../utilities/task.utility";
import { useUpdateTaskFollowUpMutation } from "../../../hooks/mutations/task.mutation";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const TaskFollowUp = ({ task, canEdit }: { task: IApiTask; canEdit: boolean }) => {
  const flagged = useFlaggedPeopleQuery();
  const waitChoices = [...WAIT_WHO_CHOICES, ...waitWhoNames(flagged.data, task.taskType)];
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
        <Box component="strong">מעקב אחר תשובה או אישור</Box>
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
        <Box sx={{ gridColumn: "1 / -1", ...styles.row({ gap: "6px" }) }}>
          {waitChoices.map(who => (
            <Button
              key={who}
              text={who}
              size={BUTTON_SIZES.COMPACT}
              onClick={() => setEdit({ ...edit, waitingFor: edit.waitingFor === who ? "" : who })}
              variant={edit.waitingFor === who ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
            />
          ))}
        </Box>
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
