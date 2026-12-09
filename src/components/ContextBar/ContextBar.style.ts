import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const useStyles = () =>
  createStyles({
    crumbs: {
      gap: "2px",
      minWidth: 0,
      fontSize: 13,
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      color: theme.palette.textMuted,
      "@media (max-width: 700px)": { display: "none" },
    },
    crumb: { gap: "2px", display: "inline-flex", alignItems: "center", whiteSpace: "pre" },
    crumbLink: {
      color: theme.palette.link,
      textDecoration: "none",
      "&:hover": { textDecoration: "underline" },
    },
    actions: {
      gap: "6px",
      display: "flex",
      alignItems: "center",
      "@media (max-width: 900px)": { display: "none" },
    },
  });
