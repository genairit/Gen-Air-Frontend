import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { MUTED_CAPTION } from "../../styles/templates.style";

const { palette } = theme;

export const DASHBOARD_STYLES = createStyles({
  tiles: {
    gap: "12px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  },
  tileValue: { fontSize: 22, fontWeight: 700, lineHeight: 1.1, overflowWrap: "anywhere" },
  caption: MUTED_CAPTION,
  split: {
    gap: "12px",
    display: "grid",
    gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
  },
  sectionTitle: { fontSize: 14, fontWeight: 700, margin: 0 },
  barRow: {
    gap: "10px",
    fontSize: 13,
    display: "grid",
    alignItems: "center",
    gridTemplateColumns: "minmax(90px, 1fr) minmax(60px, 2fr) auto",
  },
  track: { height: 8, borderRadius: 4, overflow: "hidden", background: palette.surfaceHover },
  fill: (ratio: number) => ({
    height: "100%",
    background: palette.primary,
    width: `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%`,
  }),
  link: { color: "inherit", fontWeight: 600, textDecoration: "none" },
  board: {
    gap: "12px",
    display: "grid",
    alignItems: "start",
    gridTemplateColumns: { xs: "1fr", md: "repeat(4, 1fr)" },
  },
  chart: {
    gap: "6px",
    height: 140,
    display: "grid",
    alignItems: "end",
    gridTemplateColumns: "repeat(12, 1fr)",
  },
  chartMonth: {
    gap: "4px",
    height: "100%",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  chartBar: (ratio: number, collected: boolean) => ({
    flex: 1,
    maxWidth: 14,
    borderRadius: "3px 3px 0 0",
    height: `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%`,
    minHeight: ratio > 0 ? 2 : 0,
    background: collected ? palette.primary : palette.surfaceHover,
  }),
  chartLabels: {
    gap: "6px",
    display: "grid",
    fontSize: 11,
    textAlign: "center",
    gridTemplateColumns: "repeat(12, 1fr)",
  },
  column: { gap: "8px", display: "flex", flexDirection: "column", minWidth: 0 },
});
