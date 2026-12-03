import {
  MOBILE_NAV_TOP_PX,
  MOBILE_LAYOUT_QUERY,
  MOBILE_NAV_LAYOUT_PX,
} from "../constants/layout.constant";

import { createStyles } from "../create-styles";
import { theme } from "../constants/theme.constants";

const MOBILE_NAV_SHADOW = "0 2px 12px rgba(15, 23, 42, 0.1)";

export const useStyles = () =>
  createStyles({
    shell: {
      display: "flex",
      height: "100dvh",
      overflow: "hidden",
      color: theme.palette.charcoal,
      backgroundColor: theme.palette.iceWhite,
    },
    sidebarSlot: {
      top: 0,
      width: 224,
      flexShrink: 0,
      height: "100%",
      position: "sticky",
      paddingBlock: "18px",
      paddingInlineStart: "16px",
      [`@media ${MOBILE_LAYOUT_QUERY}`]: { display: "none" },
    },
    sidebar: {
      width: "100%",
      height: "100%",
      minHeight: 0,
    },
    main: {
      flex: 1,
      minWidth: 0,
      minHeight: 0,
      gap: "18px",
      display: "flex",
      flexDirection: "column",
      padding: "18px 22px 22px",
      "& > :first-child": { flexShrink: 0 },
      [`@media ${MOBILE_LAYOUT_QUERY}`]: {
        gap: "16px",
        padding: `12px 14px calc(${MOBILE_NAV_TOP_PX + 10}px + env(safe-area-inset-bottom))`,
      },
    },
    viewport: {
      flex: "1 1 0",
      minHeight: 0,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      overflow: "auto",
      overscrollBehavior: "contain",
    },
    mobileNavigation: {
      display: "none",
      zIndex: 10,
      bottom: `calc(${MOBILE_NAV_LAYOUT_PX.EDGE_OFFSET}px + env(safe-area-inset-bottom))`,
      height: MOBILE_NAV_LAYOUT_PX.HEIGHT,
      left: MOBILE_NAV_LAYOUT_PX.EDGE_OFFSET,
      right: MOBILE_NAV_LAYOUT_PX.EDGE_OFFSET,
      width: "auto",
      maxWidth: "none",
      position: "fixed",
      padding: "4px",
      boxShadow: MOBILE_NAV_SHADOW,
      [`@media ${MOBILE_LAYOUT_QUERY}`]: { display: "grid" },
    },
  });
