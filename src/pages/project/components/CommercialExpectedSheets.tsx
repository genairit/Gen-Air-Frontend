import { useState } from "react";
import { Box } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { saveCommercialExpectedSheetsAction } from "../../../actions/drive.action";
import type { IExpectedCommercialSheet } from "../../../interfaces/drive-file.interface";

interface ICommercialExpectedSheetsProps {
  projectId: string;
  expectedSheets: IExpectedCommercialSheet[];
}

export default function CommercialExpectedSheets({
  projectId,
  expectedSheets,
}: ICommercialExpectedSheetsProps) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const save = useMutation({
    mutationFn: saveCommercialExpectedSheetsAction,
    onSuccess: () => setEditing(false),
  });
  const open = () => {
    setText(
      expectedSheets
        .map(sheet => (sheet.revision ? `${sheet.number} | ${sheet.revision}` : sheet.number))
        .join("\n"),
    );
    save.reset();
    setEditing(true);
  };

  if (!editing)
    return <Button size="compact" onClick={open} variant="neutral" text="רשימת גיליונות צפויה" />;
  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <TextField
        multiline
        type="text"
        minRows={3}
        value={text}
        onChange={setText}
        placeholder="M-04 | 2"
        title="גיליונות צפויים"
        helperText="גיליון אחד בשורה. כתבו מהדורה אחרי הסימן | אם היא ידועה."
      />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          size="compact"
          text="שמירת הרשימה"
          isLoading={save.isPending}
          onClick={() => save.mutate({ projectId, text })}
        />
        <Button
          text="ביטול"
          size="compact"
          variant="neutral"
          disabled={save.isPending}
          onClick={() => setEditing(false)}
        />
      </Box>
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
    </Box>
  );
}
