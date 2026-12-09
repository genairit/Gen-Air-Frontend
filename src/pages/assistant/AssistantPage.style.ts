import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const { palette, glass, radius } = theme;

export const ASSISTANT_STYLES = createStyles({
  surface: {
    display: "flex",
    overflow: "hidden",
    flexDirection: "column",
    borderRadius: radius.card,
    backgroundColor: palette.surface,
    border: `1px solid ${glass.rim}`,
    minHeight: "60dvh",
    maxHeight: "calc(100dvh - 200px)",
  },
  suggestions: { display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px", mt: 2 },
});
