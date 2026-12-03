import { createStyles } from "../../../create-styles";

export const useStyles = () =>
  createStyles({
    identity: {
      minWidth: 0,
      width: "100%",
      gap: "6px 12px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
    },
    titleRow: {
      minWidth: 0,
      maxWidth: "100%",
      gap: "8px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
    },
    title: {
      margin: 0,
      fontSize: "clamp(1.125rem, 2vw, 1.5rem)",
      fontWeight: 700,
    },
    stageStrip: {
      flex: "0 1 auto",
      width: "max-content",
      minWidth: 0,
      maxWidth: "100%",
      overflowX: "auto",
    },
  });
