import { createStyles } from "../../create-styles";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const TRASH_STYLES = createStyles({
  search: { width: { xs: "100%", md: 320 } },
  muted: { ...MUTED_CAPTION, fontSize: 13 },
});
