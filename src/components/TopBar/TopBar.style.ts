import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const useStyles = () =>
  createStyles({
    bar: {
      gap: "8px",
      minHeight: 52,
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      padding: "4px 10px",
      justifyContent: "space-between",
      borderRadius: theme.radius.card,
      border: `1px solid ${theme.glass.rim}`,
      backgroundColor: theme.glass.strong,
    },
    title: {
      margin: 0,
      fontSize: 16,
      fontWeight: 700,
    },
  });
