import { createStyles } from "../../../create-styles";
import { theme } from "../../../constants/theme.constants";
import { MUTED_CAPTION, MONOSPACE_CAPTION } from "../../../styles/templates.style";

export const styles = createStyles({
  board: {
    display: "grid",
    gridTemplateRows: "auto minmax(0,1fr) auto",
    gap: "10px",
    height: "100%",
    maxHeight: "100%",
    minHeight: 0,
    minWidth: 0,
  },
  groups: { display: "grid", gap: "20px", minWidth: 0, padding: "4px" },
  section: { display: "grid", gap: "10px", minWidth: 0 },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  sectionTitle: { fontSize: 18, fontWeight: 700, margin: 0 },
  grid: {
    display: "grid",
    gap: "12px",
    gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,250px),1fr))",
  },
  link: {
    minWidth: 0,
    textDecoration: "none",
    color: "inherit",
    "&::after": { content: '""', position: "absolute", inset: 0, borderRadius: theme.radius.card },
    "&:focus-visible::after": { outline: `2px solid ${theme.palette.primary}`, outlineOffset: 2 },
  },
  stageButton: {
    position: "relative",
    borderRadius: theme.radius.pill,
    "&:focus-visible": { outline: `2px solid ${theme.palette.primary}`, outlineOffset: 2 },
  },
  card: {
    position: "relative",
    minWidth: 0,
    "@media (hover:hover)": {
      "&:hover": {
        borderColor: theme.palette.airBlueOutline,
        backgroundColor: theme.palette.surfaceHover,
      },
    },
    overflowWrap: "anywhere",
    borderColor: theme.glass.border,
    backgroundColor: theme.palette.surface,
  },
  meta: {
    ...MUTED_CAPTION,
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: "8px",
    flexWrap: "wrap",
  },
  code: MONOSPACE_CAPTION,
  title: { fontSize: 18, lineHeight: 1.35, fontWeight: 700, margin: 0 },
  customer: { fontSize: 14, fontWeight: 600 },
  address: MUTED_CAPTION,
  footer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
    marginBlockStart: "auto",
    paddingBlockStart: "4px",
  },
  updated: { ...MUTED_CAPTION, fontSize: 12, marginInlineStart: "auto" },
});
