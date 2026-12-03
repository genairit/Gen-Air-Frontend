import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const useStyles = () =>
  createStyles({
    section: {
      minWidth: 0,
      flexBasis: "100%",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "2px 10px",
    },
    disclosure: {
      minWidth: 0,
      maxWidth: "100%",
      "&[open]": { flexBasis: "100%" },
    },
    toggle: {
      cursor: "pointer",
      width: "fit-content",
      paddingBlock: "4px",
      fontSize: 12,
      fontWeight: 600,
      color: theme.palette.primary,
      "&:focus-visible": { outline: `2px solid ${theme.palette.primary}`, outlineOffset: 2 },
      "@media (pointer: coarse)": { minHeight: 44, alignContent: "center" },
    },
    content: {
      paddingBlock: "8px",
      borderBlockStart: `1px solid ${theme.glass.border}`,
      maxHeight: "40dvh",
      overflowY: "auto",
      minWidth: 0,
      "& section": { boxShadow: "none", border: 0, padding: "8px", background: "transparent" },
    },
  });
