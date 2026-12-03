import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const { palette, glass, radius } = theme;

const HIGHLIGHTED_STYLE = { backgroundColor: palette.airBlue, boxShadow: glass.selectedEdge };

export const useStyles = () =>
  createStyles({
    column: ({ isHighlighted }: { isHighlighted: boolean }) => ({
      minHeight: 140,
      ...(isHighlighted ? HIGHLIGHTED_STYLE : {}),
    }),
    header: {
      display: "flex",
      padding: "6px 8px 0",
      alignItems: "center",
      justifyContent: "space-between",
    },
    title: {
      gap: "10px",
      fontSize: 14,
      fontWeight: 700,
      display: "flex",
      alignItems: "center",
    },
    empty: {
      fontSize: 13,
      padding: "14px",
      textAlign: "center",
      color: palette.textMuted,
      borderRadius: radius.panel,
      border: `1px dashed ${palette.outline}`,
    },
  });
