import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import TextField from "../../../../components/TextField/TextField";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { APARTMENT_ROW_COPY } from "../../../../constants/apartment.constant";
import { useUpdateApartmentMutation } from "../../../../hooks/mutations/apartment.mutation";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IApartmentNotesDialogProps {
  apartmentId: string;
  onClose: () => void;
  notes: string | null;
}

/** Quick editor for the apartment notes (prototype aptLowNote, notes part). */
const ApartmentNotesDialog: FC<IApartmentNotesDialogProps> = ({ notes, apartmentId, onClose }) => {
  const styles = usePageStyles();
  const mutation = useUpdateApartmentMutation();
  const [value, setValue] = useState(notes ?? "");
  const save = () =>
    mutation.mutate(
      { apartmentId, changes: { notes: value.trim() || null } },
      { onSuccess: onClose },
    );

  return (
    <GenericPopup
      open
      onClose={onClose}
      title={APARTMENT_ROW_COPY.NOTES_EDIT_TITLE}
      buttons={{
        primary: { text: APARTMENT_ROW_COPY.NOTES_SAVE, onClick: save },
        secondary: { text: APARTMENT_ROW_COPY.NOTES_CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.stack({ gap: "10px" })}>
          <TextField
            multiline
            value={value}
            onChange={setValue}
            type={FIELD_TYPES.TEXT}
            title={APARTMENT_ROW_COPY.NOTES}
          />
          {mutation.isError && (
            <Box role="alert" component="span">
              {getApiErrorMessage(mutation.error)}
            </Box>
          )}
        </Box>
      }
    />
  );
};

export default ApartmentNotesDialog;
