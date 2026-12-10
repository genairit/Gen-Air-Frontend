import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

const { palette, glass, radius } = theme;

export const getNavigationIconColor = (isActive: boolean) =>
  isActive ? palette.primary : palette.textMuted;

export const getNavigationDotColor = (isActive: boolean) =>
  isActive ? palette.primary : palette.textMuted;

export const useStyles = () =>
  createStyles({
    bar: ({ itemCount }: { itemCount: number }) => ({
      gap: "3px",
      height: 84,
      width: "100%",
      maxWidth: 420,
      padding: "10px",
      display: "grid",
      borderRadius: radius.badge,
      border: `1px solid ${glass.rim}`,
      boxShadow: glass.shadow,
      backgroundColor: glass.strong,
      gridTemplateColumns: `repeat(${itemCount}, 1fr)`,
    }),
    sheet: {
      gap: "6px",
      padding: "16px",
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
    },
    item: ({ isActive }: { isActive: boolean }) => ({
      gap: "4px",
      fontSize: 12,
      fontWeight: 600,
      fontFamily: "inherit",
      flexDirection: "column",
      borderRadius: radius.badge,
      color: getNavigationIconColor(isActive),
      backgroundColor: isActive ? palette.airBlue : "transparent",
    }),
  });
