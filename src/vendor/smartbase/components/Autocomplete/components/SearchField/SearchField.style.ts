import {
  type TFieldCursor,
  type IAutocompleteStyleParams,
} from "../../../../interfaces/autocomplete.interface";

import { alpha } from "@mui/material";
import { createStyles } from "../../../../create-styles";
import { AUTOCOMPLETE_TOKENS as TOKENS } from "../../../../constants/autocomplete.constant";

export const useStyles = ({ colors }: IAutocompleteStyleParams) =>
  createStyles({
    field: (cursor: TFieldCursor) => ({
      gap: "10px",
      width: "100%",
      display: "flex",
      cursor,
      minHeight: "44px",
      "@media (pointer: fine)": { minHeight: "40px" },
      alignItems: "center",
      borderRadius: "999px",
      boxSizing: "border-box",
      paddingInlineEnd: "12px",
      border: `1px solid ${TOKENS.BORDER}`,
      paddingInlineStart: "17px",
      backgroundColor: TOKENS.SURFACE,
      transition: "border-color 0.18s ease, box-shadow 0.18s ease",
      "&:focus-within": {
        borderColor: colors.accent,
        boxShadow: `0 0 0 2px ${alpha(colors.accent, 0.15)}`,
      },
    }),
    startIcon: {
      flex: "0 0 auto",
      fontSize: "22px",
      color: colors.placeholder,
    },
    endIcon: {
      flex: "0 0 auto",
      fontSize: "20px",
      color: colors.placeholder,
    },
    clearIcon: {
      fontSize: "20px",
    },
    clearButton: {
      width: "30px",
      height: "30px",
      flex: "0 0 auto",
      borderRadius: "999px",
      color: colors.placeholder,
      "&:active": { transform: "scale(0.92)" },
      "&:hover": { color: colors.text, backgroundColor: alpha(colors.accent, 0.18) },
      transition: "background-color 0.16s ease, color 0.16s ease, transform 0.16s ease",
    },
  });
