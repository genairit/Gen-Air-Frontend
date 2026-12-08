import { createStyles } from "../../create-styles";
import { MUTED_CAPTION } from "../../styles/templates.style";

export const TRACKING_STYLES = createStyles({
  zero: { ...MUTED_CAPTION, fontSize: 13 },
  chips: { display: "flex", flexWrap: "wrap", gap: "8px" },
});
