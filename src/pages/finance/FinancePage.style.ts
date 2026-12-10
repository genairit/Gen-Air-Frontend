import { createStyles } from "../../create-styles";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const FINANCE_STYLES = createStyles({
  tiles: {
    gap: "12px",
    display: "grid",
    gridTemplateColumns: { xs: "repeat(auto-fit, minmax(170px, 1fr))", md: "repeat(5, 1fr)" },
  },
  tileValue: { fontSize: 20, fontWeight: 700, lineHeight: 1.1, overflowWrap: "anywhere" },
  tileLabel: MUTED_CAPTION,
  filters: { gap: "12px", display: "flex", flexWrap: "wrap", alignItems: "center" },
  search: { width: { xs: "100%", md: 320 } },
  link: { color: "inherit", fontWeight: 600, textDecoration: "none" },
  muted: { ...MUTED_CAPTION, fontSize: 13 },
  stack: { gap: "12px", display: "flex", flexDirection: "column", minHeight: 0, height: "100%" },
});
