import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";

export const WORKSPACE_DESKTOP = "@media (min-height: 580px)";

export const useStyles = () =>
  createStyles({
    workspace: {
      minWidth: 0,
      minHeight: 0,
      display: "flex",
      flexDirection: "column",
      gap: { xs: "12px", md: "16px" },
      [WORKSPACE_DESKTOP]: { flex: "1 1 0" },
      '&:has([data-project-panel="apartments"]:not([hidden]))': { flex: "1 1 0" },
      "@media (pointer: coarse)": {
        "& button:not([role=tab])": { minHeight: 44, minWidth: 44 },
        "& [role=tab]": { minHeight: 44 },
      },
    },
    surface: {
      minHeight: 0,
      minWidth: 0,
      [WORKSPACE_DESKTOP]: { flex: "1 1 0" },
    },
    projectSurface: {
      minHeight: 0,
      minWidth: 0,
      '&:has(> [data-project-panel="apartments"]:not([hidden]))': { flex: "1 1 0" },
      background: "transparent",
      border: 0,
      boxShadow: "none",
      [WORKSPACE_DESKTOP]: { flex: "1 1 0" },
    },
    projectTabBar: {
      minWidth: 0,
      flexShrink: 0,
      overflowX: "auto",
      backgroundColor: theme.palette.surface,
      borderBottom: `1px solid ${theme.glass.border}`,
      borderRadius: theme.radius.badge,
    },
    toolbar: {
      display: "flex",
      gap: "8px",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      "&[data-panel-action]": { flexWrap: "nowrap" },
      "@media (min-width:900px)": { flexWrap: "nowrap" },
      flexShrink: 0,
    },
    actions: {
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      "&:empty": { display: "none" },
    },
    tabBar: {
      minWidth: 0,
      maxWidth: "100%",
      flexShrink: 1,
      overflowX: "auto",
      padding: "4px",
    },
    panel: {
      minWidth: 0,
      minHeight: 0,
      padding: "4px",
      outlineOffset: "-2px",
      "&:focus-visible": { outline: `2px solid ${theme.palette.primary}` },
      "&[hidden]": { display: "none" },
      '&[data-project-panel="apartments"]:not([hidden])': {
        display: "flex",
        flexDirection: "column",
        flex: "1 1 0",
        overflow: "hidden",
        scrollbarGutter: "auto",
      },
      "& > section, & > div > section": {
        boxShadow: "none",
        border: 0,
        background: "transparent",
        padding: "10px",
      },
      [WORKSPACE_DESKTOP]: { flex: "1 1 0", overflowY: "auto", scrollbarGutter: "stable" },
    },
    titledPanel: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      padding: "10px 14px",
      "& > section, & > div > section": { padding: 0 },
    },
    footer: {
      flexShrink: 0,
      minWidth: 0,
      bottom: 0,
      zIndex: 3,
      position: "sticky",
      backgroundColor: theme.palette.surface,
      padding: "8px 12px",
      borderRadius: theme.radius.card,
      boxShadow: theme.glass.shadowSmall,
      [WORKSPACE_DESKTOP]: { position: "static" },
    },
  });
