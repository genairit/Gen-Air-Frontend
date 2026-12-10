import {
  toLightingPayload,
  getLightingHeightError,
} from "../../../../utilities/project-constraints.utility";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import TextField from "../../../../components/TextField/TextField";
import type { IApiProject } from "../../../../interfaces/api.interface";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { toApartmentLightingValues } from "../../../../utilities/apartment.utility";
import ProjectLightingFields from "../../../project-form/components/ProjectLightingFields";
import { useUpdateApartmentMutation } from "../../../../hooks/mutations/apartment.mutation";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import {
  APARTMENT_ROW_COPY,
  APARTMENT_LIGHTING_COPY,
} from "../../../../constants/apartment.constant";

interface IApartmentNotesDialogProps {
  onClose: () => void;
  apartment: IApiProject;
}

/** Quick editor for the apartment lowering and notes (prototype aptLowNote). */
const ApartmentNotesDialog: FC<IApartmentNotesDialogProps> = ({ apartment, onClose }) => {
  const styles = usePageStyles();
  const mutation = useUpdateApartmentMutation();
  const [value, setValue] = useState(apartment.notes ?? "");
  const [lighting, setLighting] = useState(toApartmentLightingValues(apartment));
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);
  const save = () => {
    setIsSubmitAttempted(true);
    if (getLightingHeightError(lighting)) {
      return;
    }

    mutation.mutate(
      {
        apartmentId: apartment.id,
        changes: {
          notes: value.trim() || null,
          hasOwnLighting: true,
          ...toLightingPayload(lighting),
        },
      },
      { onSuccess: onClose },
    );
  };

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
          <ProjectLightingFields
            values={lighting}
            isSubmitAttempted={isSubmitAttempted}
            subtitle={APARTMENT_LIGHTING_COPY.FORM_SUBTITLE}
            onChange={changes => setLighting(current => ({ ...current, ...changes }))}
          />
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
