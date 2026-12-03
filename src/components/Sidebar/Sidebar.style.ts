import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const { palette, glass, radius } = theme;

export const useStyles = () =>
  createStyles({
    sidebar: {
      gap: "20px",
      width: 200,
      minHeight: 0,
      display: "flex",
      overflowY: "auto",
      flexShrink: 0,
      padding: "16px 10px 10px",
      flexDirection: "column",
      color: palette.charcoal,
      borderRadius: radius.card,
      border: `1px solid ${glass.rim}`,
      backgroundColor: glass.strong,
    },
    brand: {
      display: "flex",
      padding: "4px 10px",
      justifyContent: "center",
    },
    navigation: {
      gap: "4px",
      display: "flex",
      flexDirection: "column",
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: 600,
      padding: "0 14px 4px",
      letterSpacing: "0.06em",
      color: palette.textMuted,
    },
    spacer: {
      flex: 1,
    },
    pill: {
      height: 44,
      gap: "12px",
      fontSize: 14,
      width: "100%",
      fontWeight: 600,
      fontFamily: "inherit",
      borderRadius: radius.badge,
      justifyContent: "flex-start",
      paddingInlineEnd: "10px",
      paddingInlineStart: "8px",
    },
  });
