import { theme } from "../../../theme";
import { createStyles } from "../../../create-styles";
import { theme as genAirTheme } from "../../../../../constants/theme.constants";

const { ink, danger } = theme.colors;

const DISPLAY_FONT = "Rubik, 'Segoe UI', system-ui, sans-serif";

export const useStyles = () =>
  createStyles({
    header: {
      gap: "10px",
      display: "flex",
      alignItems: "center",
    },
    titles: {
      flex: 1,
      gap: "8px",
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
    },
    titleRow: {
      gap: "10px",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
    },
    title: {
      color: ink,
      margin: "0 2px",
      fontSize: "14px",
      fontWeight: 700,
      position: "relative",
      fontFamily: DISPLAY_FONT,
    },
    subtitle: {
      margin: "0 2px",
      fontSize: "12px",
      textAlign: "start",
      color: theme.text.secondary,
    },
    actions: {
      gap: "8px",
      flex: "none",
      display: "flex",
      alignItems: "center",
      marginInlineStart: "auto",
    },
    removeButton: {
      width: "30px",
      height: "30px",
      flex: "none",
      color: theme.text.secondary,
      backgroundColor: `color-mix(in srgb, ${ink} 4%, ${genAirTheme.palette.surface})`,

      "&:hover": {
        color: danger,
        backgroundColor: `color-mix(in srgb, ${danger} 12%, ${genAirTheme.palette.surface})`,
      },
    },
    removeGlyph: {
      fontSize: "16px",
    },
  });
