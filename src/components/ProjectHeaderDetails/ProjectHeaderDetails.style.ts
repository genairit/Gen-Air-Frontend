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
      gap: "4px 12px",
    },
    toggle: {
      marginInlineStart: "auto",
      color: theme.palette.link,
      borderColor: "transparent",
    },
    content: {
      minWidth: 0,
      "& section": { boxShadow: "none" },
      "& > p": { marginBlockEnd: 0 },
    },
  });
