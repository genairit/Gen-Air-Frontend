import type { FC } from "react";
import { Box } from "@mui/material";
import { validateFreeText } from "../../../../utilities/validators/free-text.validator";
import TextField, { type TTextfieldProps } from "../../../../components/TextField/TextField";

const FIELD_BASIS = "1 1 150px";

/** Estimate fields take codes, decimals and Latin text, so the Hebrew-only / digits-only defaults do not apply. */
const BoqTextField: FC<TTextfieldProps> = props => (
  <Box sx={{ flex: FIELD_BASIS, minWidth: 0 }}>
    <TextField compact validator={validateFreeText} {...props} />
  </Box>
);

export default BoqTextField;
