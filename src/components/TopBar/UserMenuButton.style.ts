import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const { palette, glass, radius } = theme;

export const useStyles = () =>
  createStyles({
    button: {
      gap: "8px",
      height: 44,
      fontFamily: "inherit",
      padding: "0 10px 0 4px",
      borderRadius: radius.badge,
      color: palette.charcoal,
      border: `1px solid ${glass.border}`,
      backgroundColor: palette.white,
    },
    chevron: {
      fontSize: 11,
      color: palette.textMuted,
    },
    menuItem: {
      gap: "8px",
      minHeight: 44,
      color: palette.charcoal,
      "&[aria-checked='true']": {
        backgroundColor: palette.airBlue,
      },
    },
    roleLabel: {
      flex: 1,
      textAlign: "right",
      whiteSpace: "nowrap",
    },
    selectedCheck: {
      color: palette.primary,
    },
    error: {
      px: 2,
      py: 1,
      maxWidth: 320,
      color: palette.danger,
    },
  });
