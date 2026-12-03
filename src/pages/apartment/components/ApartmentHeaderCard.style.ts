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
      minWidth: 0,
      width: "100%",
      gap: "10px 16px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
    },
    details: {
      width: "100%",
      minWidth: 0,
      maxWidth: "100%",
      gap: "2px",
      display: "flex",
      flexDirection: "column",
    },
    titleRow: {
      minWidth: 0,
      maxWidth: "100%",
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
    stageStrip: {
      flex: "0 1 auto",
      width: "max-content",
      minWidth: 0,
      maxWidth: "100%",
      overflowX: "auto",
    },
    stageTitle: {
      fontWeight: 700,
      color: palette.charcoal,
    },
  });
