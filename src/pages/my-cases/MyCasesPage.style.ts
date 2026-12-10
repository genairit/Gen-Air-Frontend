import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { MUTED_CAPTION } from "../../styles/templates.style";

const { palette } = theme;

export const useStyles = () =>
  createStyles({
    tiles: {
      gap: "12px",
      display: "grid",
      gridTemplateColumns: { xs: "repeat(auto-fit, minmax(140px, 1fr))", md: "repeat(5, 1fr)" },
    },
    tileValue: { fontSize: 28, fontWeight: 700, lineHeight: 1.1 },
    tileLabel: MUTED_CAPTION,
    toolbar: { gap: "12px", display: "flex", flexWrap: "wrap", alignItems: "center" },
    filter: { minWidth: 220 },
    spacer: { flex: 1 },
    sectionHeader: { gap: "8px", display: "flex", alignItems: "center", margin: "8px 2px 0" },
    sectionTitle: { fontSize: 14, fontWeight: 700 },
    caseRow: {
      gap: "12px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      padding: "10px 4px",
      borderBottom: `1px solid ${palette.surfaceHover}`,
    },
    caseHead: {
      flex: "1 1 220px",
      minWidth: 0,
      cursor: "pointer",
      textAlign: "start",
      background: "none",
      border: 0,
      padding: 0,
      font: "inherit",
      color: "inherit",
    },
    caseTitle: { fontWeight: 700 },
    casePlace: MUTED_CAPTION,
    inline: { padding: "8px 12px 14px", borderBottom: `1px solid ${palette.surfaceHover}` },
    chips: { gap: "8px", display: "flex", flexWrap: "wrap" },
    taskChip: {
      gap: "6px",
      display: "inline-flex",
      alignItems: "center",
      cursor: "pointer",
      background: "none",
      border: 0,
      padding: 0,
    },
  });
