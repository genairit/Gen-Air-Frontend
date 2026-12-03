import { createStyles } from "../../../create-styles";
import { theme } from "../../../constants/theme.constants";
import { MUTED_CAPTION } from "../../../styles/templates.style";

const { palette } = theme;

export const useStyles = () =>
  createStyles({
    breadcrumb: {
      ...MUTED_CAPTION,
      gap: "8px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
    },
    crumbLink: {
      fontWeight: 600,
      textDecoration: "none",
      color: palette.primary,
    },
    identity: {
      gap: "10px 16px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
    },
    details: {
      minWidth: 0,
      maxWidth: "100%",
      gap: "2px",
      display: "flex",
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
      fontSize: "clamp(1.125rem, 2vw, 1.5rem)",
      fontWeight: 700,
    },
    stageLabel: {
      ...MUTED_CAPTION,
      gap: "6px",
      display: "flex",
      alignItems: "center",
    },
    stageStrip: { minWidth: 0, maxWidth: "100%", overflowX: "auto" },
    stageTitle: {
      fontWeight: 700,
      color: palette.charcoal,
    },
  });
