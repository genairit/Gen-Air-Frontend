import { createStyles } from "../../create-styles";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const PURCHASING_STYLES = createStyles({
  search: { width: { xs: "100%", md: 320 } },
  link: { color: "inherit", fontWeight: 600, textDecoration: "none" },
  muted: { ...MUTED_CAPTION, fontSize: 13 },
});
