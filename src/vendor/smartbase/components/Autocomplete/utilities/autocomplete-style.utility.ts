import type { IAutocompleteColors } from "../../../interfaces/autocomplete.interface";
import { AUTOCOMPLETE_TOKENS as TOKENS } from "../../../constants/autocomplete.constant";

export const getGlassPanel = (hasShadow: boolean, colors: IAutocompleteColors) => ({
  overflow: "hidden",
  backdropFilter: TOKENS.PANEL_GLASS,
  WebkitBackdropFilter: TOKENS.PANEL_GLASS,
  backgroundColor: colors.surface,
  border: `1px solid ${colors.border}`,
  boxShadow: hasShadow ? TOKENS.FLOAT_SHADOW : "none",
});
