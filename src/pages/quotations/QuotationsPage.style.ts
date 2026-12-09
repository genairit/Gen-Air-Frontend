import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const QUOTATIONS_STYLES = createStyles({
  searchActions: { gap: "12px", display: "flex", alignItems: "center", flexWrap: "wrap" },
  search: { width: { xs: "100%", md: 320 } },
  cell: {
    gap: "4px",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  },
  number: { fontSize: 15, fontWeight: 700, color: theme.palette.charcoal },
  caption: { ...MUTED_CAPTION, fontSize: 12 },
  strong: { fontSize: 14, fontWeight: 600 },
  mobileRow: {
    gap: "6px",
    display: "flex",
    cursor: "pointer",
    textAlign: "start",
    padding: "12px 4px",
    background: "none",
    border: 0,
    font: "inherit",
    color: "inherit",
    flexDirection: "column",
    borderBottom: `1px solid ${theme.palette.surfaceHover}`,
  },
});
