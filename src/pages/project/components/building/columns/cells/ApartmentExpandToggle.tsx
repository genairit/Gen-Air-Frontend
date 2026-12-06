import type { FC } from "react";
import { ButtonBase } from "@mui/material";
import { theme } from "../../../../../../constants/theme.constants";
import { APARTMENT_ROW_COPY } from "../../../../../../constants/apartment.constant";

interface IApartmentExpandToggleProps {
  isExpanded: boolean;
  onToggle: () => void;
}

const COLLAPSED_GLYPH = "◂";
const EXPANDED_GLYPH = "▾";

const ApartmentExpandToggle: FC<IApartmentExpandToggleProps> = ({ isExpanded, onToggle }) => (
  <ButtonBase
    aria-expanded={isExpanded}
    title={APARTMENT_ROW_COPY.EXPAND}
    aria-label={isExpanded ? APARTMENT_ROW_COPY.COLLAPSE : APARTMENT_ROW_COPY.EXPAND}
    onClick={event => {
      event.stopPropagation();
      onToggle();
    }}
    sx={{
      width: 28,
      height: 28,
      flexShrink: 0,
      fontSize: 14,
      borderRadius: "8px",
      color: theme.palette.textMuted,
      border: `1px solid ${theme.glass.border}`,
      "&:hover": { backgroundColor: theme.palette.surfaceHover },
    }}
  >
    {isExpanded ? EXPANDED_GLYPH : COLLAPSED_GLYPH}
  </ButtonBase>
);

export default ApartmentExpandToggle;
