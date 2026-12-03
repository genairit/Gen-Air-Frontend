import {
  type SurfaceDepthType,
  type SurfaceRadiusType,
  SHADOW_BY_SURFACE_DEPTH,
} from "../../constants/surface.constant";

import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

interface ICardStyleOptions {
  gap: string;
  padding: string;
  isClickable: boolean;
  depth: SurfaceDepthType;
  radius: SurfaceRadiusType;
}

const CARD_MOTION = {
  transition: "border-color 140ms ease, background-color 140ms ease",
  "@media (hover: hover)": {
    "&:hover": {
      borderColor: theme.palette.airBlueOutline,
      backgroundColor: theme.palette.surfaceHover,
    },
  },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
  },
} as const;

export const useStyles = () =>
  createStyles({
    card: ({ depth, radius, padding, gap, isClickable }: ICardStyleOptions) => ({
      gap,
      padding,
      minWidth: 0,
      display: "flex",
      position: "relative",
      flexDirection: "column",
      borderRadius: theme.radius[radius],
      cursor: isClickable ? "pointer" : "default",
      border: `1px solid ${theme.glass.rim}`,
      backgroundColor: theme.glass.strong,
      boxShadow: SHADOW_BY_SURFACE_DEPTH[depth],
      "&:focus-within": {
        zIndex: 1,
        ...(isClickable && {
          outline: `2px solid ${theme.palette.primary}`,
          outlineOffset: 2,
        }),
      },
      "&:has([role='combobox'][aria-expanded='true'])": {
        zIndex: 2,
      },
      ...(isClickable ? CARD_MOTION : {}),
    }),
    actionButton: {
      inset: 0,
      width: "100%",
      height: "100%",
      opacity: 0,
      border: 0,
      padding: 0,
      position: "absolute",
      pointerEvents: "none",
    },
  });
