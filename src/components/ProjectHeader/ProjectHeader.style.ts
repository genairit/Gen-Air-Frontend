import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const useStyles = () =>
  createStyles({
    card: {
      flexShrink: 0,
      flexWrap: "wrap",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    breadcrumb: {
      ...MUTED_CAPTION,
      flexBasis: "100%",
      display: "flex",
      gap: "6px",
      alignItems: "center",
      "& a": { color: theme.palette.primary },
    },
    compactCard: {
      borderRadius: theme.radius.badge,
      "& > div": { minWidth: 0 },
    },
    compactTitle: { fontSize: "clamp(1.125rem, 2vw, 1.5rem)" },
    compactActions: {
      alignItems: "center",
      gap: "8px",
      "& > button": { minHeight: 32, height: 32, boxShadow: "none" },
    },
    location: { fontWeight: 400, color: theme.palette.textMuted },
    customer: {
      display: "flex",
      flexWrap: "wrap",
      gap: "2px 10px",
      color: theme.palette.textMuted,
      fontSize: 14,
      "& a": { color: theme.palette.primary },
    },
    identity: {
      gap: "18px",
      minWidth: 0,
      display: "flex",
      maxWidth: "100%",
      flexWrap: "wrap",
      alignItems: "center",
    },
    details: {
      gap: "4px",
      minWidth: 0,
      display: "flex",
      maxWidth: "100%",
      flexDirection: "column",
    },
    titleRow: {
      gap: "12px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
    },
    title: {
      margin: 0,
      fontSize: 28,
      fontWeight: 800,
      overflowWrap: "anywhere",
    },
    caption: {
      ...MUTED_CAPTION,
      gap: "8px",
      display: "flex",
      alignItems: "center",
    },
    actions: {
      gap: "14px",
      display: "flex",
      flexWrap: "wrap",
    },
    stageNote: {
      minWidth: 0,
      flexBasis: "100%",
    },
  });
