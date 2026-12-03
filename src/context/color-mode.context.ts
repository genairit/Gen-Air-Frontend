import { createContext, useContext } from "react";

export type ColorMode = "light" | "dark";

export const COLOR_MODE_STORAGE_KEY = "genair-color-mode";

export const getColorMode = (): ColorMode => {
  try {
    return localStorage.getItem(COLOR_MODE_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

export const ColorModeContext = createContext<{
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
}>({ mode: "light", setMode: () => undefined });

export const useColorMode = () => useContext(ColorModeContext);
