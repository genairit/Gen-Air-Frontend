import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const useCatalogueStyles = () =>
  createStyles({
    title: {
      margin: 0,
      fontSize: "clamp(1.25rem, 2.2vw, 1.65rem)",
      fontWeight: 700,
      overflowWrap: "anywhere",
    },
    sectionTitle: { margin: 0, fontSize: 18, fontWeight: 700 },
    filters: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "10px 12px",
    },
    search: { flex: { xs: "1 0 100%", sm: "1 1 220px" }, minWidth: 0 },
    filterSelect: { flex: { xs: "1 1 145px", sm: "0 1 160px" }, minWidth: 0 },
    fieldGrid: {
      gap: "12px",
      display: "grid",
      alignItems: "end",
      gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" },
    },
    optional: {
      overflowWrap: "anywhere",
      "& > summary": {
        cursor: "pointer",
        fontSize: 16,
        fontWeight: 700,
      },
      "&[open] > summary": { marginBlockEnd: "14px" },
    },
    mobileRowWrapper: { position: "relative" },
    mobileRowAction: { position: "absolute", top: "8px", insetInlineEnd: "8px" },
    mobileRow: {
      width: "100%",
      gap: "6px",
      minWidth: 0,
      padding: "12px",
      paddingInlineEnd: "60px",
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      textAlign: "start",
      border: `1px solid ${theme.glass.border}`,
      borderRadius: "14px",
      overflowWrap: "anywhere",
    },
    mobileMetadata: {
      gap: "8px 16px",
      display: "flex",
      flexWrap: "wrap",
      color: theme.palette.textMuted,
    },
  });
