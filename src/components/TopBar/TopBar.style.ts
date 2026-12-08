import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const useStyles = () =>
  createStyles({
    bar: {
      gap: "8px",
      minHeight: 56,
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      padding: "5px 12px",
      justifyContent: "space-between",
      borderRadius: theme.radius.card,
      border: `1px solid ${theme.glass.rim}`,
      backgroundColor: theme.glass.strong,
    },
    spacer: { flex: 1 },
    titleBlock: { minWidth: 0, display: "flex", flexDirection: "column" },
    subtitle: {
      fontSize: 12,
      color: theme.palette.textMuted,
      "@media (max-width: 700px)": { display: "none" },
    },
    title: {
      margin: 0,
      fontSize: 16,
      fontWeight: 700,
    },
  });
