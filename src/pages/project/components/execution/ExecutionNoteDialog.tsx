import { Box } from "@mui/material";
import { useState, type FC } from "react";
import TextField from "../../../../components/TextField/TextField";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { isPipeMetres } from "../../../../utilities/project-execution.utility";
import { EXECUTION_COPY } from "../../../../constants/project-execution.constant";
import type { IExecutionRow } from "../../../../interfaces/project-execution.interface";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { useExecutionNotesMutation } from "../../../../hooks/queries/project-execution.query";

interface IExecutionNoteDialogProps {
  title: string;
  buildingId: string;
  row: IExecutionRow;
  onClose: () => void;
}

const acceptAny = () => ({ isValid: true, errorText: "" });

/** Execution note and interior pipe metres of one apartment. */
const ExecutionNoteDialog: FC<IExecutionNoteDialogProps> = ({
  buildingId,
  row,
  title,
  onClose,
}) => {
  const save = useExecutionNotesMutation(buildingId);
  const [note, setNote] = useState(row.note ?? "");
  const [pipeIn, setPipeIn] = useState(row.pipeIn ?? "");
  const pipeValid = isPipeMetres(pipeIn);

  return (
    <GenericPopup
      open
      closeAfterAction
      onClose={onClose}
      closeDisabled={save.isPending}
      getActionErrorMessage={getApiErrorMessage}
      title={`${EXECUTION_COPY.NOTE_TITLE} · ${title}`}
      buttons={{
        primary: {
          text: EXECUTION_COPY.SAVE_NOTE,
          isDisabled: !pipeValid || save.isPending,
          onClick: async () => {
            await save.mutateAsync({
              rowId: row.projectId,
              input: { note: note.trim() || null, pipeIn: pipeIn.trim() || null },
            });
          },
        },
        secondary: { text: EXECUTION_COPY.CANCEL, onClick: onClose, isDisabled: save.isPending },
      }}
      content={
        <Box sx={{ display: "grid", gap: 1.5 }}>
          <TextField
            multiline
            minRows={3}
            value={note}
            maxLength={1000}
            onChange={setNote}
            validator={acceptAny}
            type={FIELD_TYPES.TEXT}
            title={EXECUTION_COPY.NOTE_LABEL}
          />
          <TextField
            isLtr
            value={pipeIn}
            maxLength={30}
            onChange={setPipeIn}
            type={FIELD_TYPES.TEXT}
            title={EXECUTION_COPY.PIPE_LABEL}
            validator={() => ({
              isValid: pipeValid,
              errorText: pipeValid ? "" : EXECUTION_COPY.PIPE_INVALID,
            })}
          />
        </Box>
      }
    />
  );
};

export default ExecutionNoteDialog;
