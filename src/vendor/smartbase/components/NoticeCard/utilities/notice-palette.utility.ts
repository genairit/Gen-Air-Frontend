import { alpha } from "@mui/material/styles";
import { NOTICE_PALETTE_WEIGHTS } from "../constants/notice-card.constant";
import { theme as genAirTheme } from "../../../../../constants/theme.constants";

export interface INoticeToneOptions {
  tone: string;
  inkWeight: number;
}

export interface INoticePalette {
  color: string;
  borderColor: string;
  backgroundColor: string;
}

export const getNoticePalette = ({ tone, inkWeight }: INoticeToneOptions): INoticePalette => ({
  color: `color-mix(in srgb, ${genAirTheme.palette.charcoal} ${inkWeight * 100}%, ${tone})`,
  borderColor: alpha(tone, NOTICE_PALETTE_WEIGHTS.BORDER_OPACITY),
  backgroundColor: `color-mix(in srgb, ${genAirTheme.palette.surface} ${(1 - NOTICE_PALETTE_WEIGHTS.BACKGROUND_TONE) * 100}%, ${tone})`,
});
