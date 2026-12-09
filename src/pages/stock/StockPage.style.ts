import { createStyles } from "../../create-styles";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const STOCK_STYLES = createStyles({
  search: { width: { xs: "100%", md: 320 } },
  code: { fontSize: 14, fontWeight: 600 },
  muted: { ...MUTED_CAPTION, fontSize: 13 },
});
