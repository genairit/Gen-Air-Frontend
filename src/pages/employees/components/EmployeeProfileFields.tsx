import type { FC } from "react";
import { Box } from "@mui/material";
import { useStyles } from "./EmployeePopup.style";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import { USER_PROFILE_COPY as COPY } from "../../../constants/user-profile.constant";
import type { IUserProfileValues } from "../../../interfaces/user-profile.interface";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const acceptAnyText = () => ({ isValid: true, errorText: "" });

interface IEmployeeProfileFieldsProps {
  disabled: boolean;
  values: IUserProfileValues;
  onChange: (changes: Partial<IUserProfileValues>) => void;
}

const EmployeeProfileFields: FC<IEmployeeProfileFieldsProps> = ({ values, disabled, onChange }) => {
  const styles = useStyles();
  return (
    <Box role="group" sx={styles.form} aria-label={COPY.TITLE}>
      <Box component="b">{COPY.TITLE}</Box>
      <CheckBox
        disabled={disabled}
        text={COPY.CONSULTANT}
        value={values.isConsultant}
        onChange={isConsultant => onChange({ isConsultant })}
      />
      <CheckBox
        disabled={disabled}
        text={COPY.QUOTE_APPROVER}
        value={values.isQuoteApprover}
        onChange={isQuoteApprover => onChange({ isQuoteApprover })}
      />
      <CheckBox
        disabled={disabled}
        text={COPY.PLAN_APPROVER}
        value={values.isPlanApprover}
        onChange={isPlanApprover => onChange({ isPlanApprover })}
      />
      <TextField
        compact
        multiline
        type={FIELD_TYPES.TEXT}
        validator={acceptAnyText}
        title={COPY.SIGNATURE_TEXT}
        value={values.signatureText}
        titleHint={COPY.SIGNATURE_TEXT_HINT}
        onChange={signatureText => onChange({ signatureText })}
      />
      <TextField
        isLtr
        compact
        type={FIELD_TYPES.TEXT}
        validator={acceptAnyText}
        title={COPY.SIGNATURE_IMAGE}
        value={values.signatureImageUrl}
        titleHint={COPY.SIGNATURE_IMAGE_HINT}
        onChange={signatureImageUrl => onChange({ signatureImageUrl })}
      />
    </Box>
  );
};

export default EmployeeProfileFields;
