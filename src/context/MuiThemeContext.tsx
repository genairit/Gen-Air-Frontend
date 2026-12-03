import createCache from "@emotion/cache";
import rtlPlugin from "stylis-plugin-rtl";
import { CacheProvider } from "@emotion/react";
import { ThemeProvider } from "@mui/material/styles";
import { type FC, useLayoutEffect, useState } from "react";
import { TEXT_DIRECTIONS } from "../constants/direction.constant";
import { type IProviderProps } from "../interfaces/provider-props";
import { CssBaseline, GlobalStyles, createTheme } from "@mui/material";
import { DARK_COLORS, LIGHT_COLORS, theme } from "../constants/theme.constants";
import { ColorModeContext, getColorMode, COLOR_MODE_STORAGE_KEY } from "./color-mode.context";

const makeMuiTheme = (mode: "light" | "dark") => {
  const colors = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
  return createTheme({
    direction: TEXT_DIRECTIONS.RTL,
    typography: { fontFamily: theme.font.body },
    palette: {
      mode,
      primary: { main: colors.link },
      secondary: { main: mode === "dark" ? "#8DB5DB" : "#1668BD" },
      background: { default: colors.canvas, paper: colors.surface },
      text: { primary: colors.ink, secondary: colors.muted },
    },
  });
};

const MUI_THEMES = { light: makeMuiTheme("light"), dark: makeMuiTheme("dark") };

const GLOBAL_STYLES = {
  ":root[data-color-mode='dark']": {
    ...Object.fromEntries(
      Object.entries(DARK_COLORS).map(([role, value]) => [`--genair-${role}`, value]),
    ),
    colorScheme: "dark",
    "--genair-icon-filter": "brightness(0) invert(0.9)",
  },
  "@keyframes genair-menu-enter": {
    from: { opacity: 0, transform: "translateY(-4px) scale(0.985)" },
    to: { opacity: 1, transform: "translateY(0) scale(1)" },
  },
  "@keyframes genair-panel-reveal": {
    from: { opacity: 0, transform: "translateY(-4px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
  "@media (prefers-reduced-motion: reduce)": {
    "*": { scrollBehavior: "auto !important" },
  },
};

const cacheRtl = createCache({
  key: "muirtl",
  stylisPlugins: [rtlPlugin],
});

const MuiThemeProvider: FC<IProviderProps> = ({ children }) => {
  const [mode, setMode] = useState(getColorMode);
  useLayoutEffect(() => {
    document.documentElement.dataset.colorMode = mode;
    try {
      localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode);
    } catch {
      // The current appearance still works when browser storage is unavailable.
    }
  }, [mode]);
  return (
    <CacheProvider value={cacheRtl}>
      <ThemeProvider theme={MUI_THEMES[mode]}>
        <CssBaseline />
        <GlobalStyles styles={GLOBAL_STYLES} />
        <ColorModeContext.Provider value={{ mode, setMode }}>{children}</ColorModeContext.Provider>
      </ThemeProvider>
    </CacheProvider>
  );
};

export default MuiThemeProvider;
