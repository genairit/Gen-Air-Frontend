import type { FC } from "react";
import { Box, ButtonBase } from "@mui/material";
import { theme } from "../../../../../../constants/theme.constants";
import { REDUCED_MOTION_QUERY } from "../../../../../../constants/layout.constant";
import { APARTMENT_ROW_COPY } from "../../../../../../constants/apartment.constant";

interface IApartmentExpandToggleProps {
  panelId: string;
  isExpanded: boolean;
  onToggle: () => void;
}

const TOUCH_TARGET_SIZE = 44;
const COLOR_TRANSITION = "background-color 0.16s ease, color 0.16s ease";

const ApartmentExpandToggle: FC<IApartmentExpandToggleProps> = ({
  panelId,
  isExpanded,
  onToggle,
}) => (
  <ButtonBase
    aria-controls={panelId}
    aria-expanded={isExpanded}
    aria-label={APARTMENT_ROW_COPY.EXPAND}
    onClick={event => {
      event.stopPropagation();
      onToggle();
    }}
    sx={{
      width: 28,
      height: 28,
      flexShrink: 0,
      borderRadius: theme.radius.pill,
      transition: COLOR_TRANSITION,
      color: isExpanded ? theme.palette.primary : theme.palette.textMuted,
      "&:hover": { color: theme.palette.primary, backgroundColor: theme.palette.surfaceHover },
      "&:active": { backgroundColor: theme.palette.airBlue },
      "&:focus-visible": {
        outlineOffset: 2,
        boxShadow: theme.glass.focus,
        outline: `2px solid ${theme.palette.primary}`,
      },
      "@media (pointer: coarse)": { minWidth: TOUCH_TARGET_SIZE, minHeight: TOUCH_TARGET_SIZE },
      [`@media ${REDUCED_MOTION_QUERY}`]: {
        transition: "none",
        "& svg": { transition: "none" },
      },
    }}
  >
    <Box
      width={16}
      aria-hidden
      height={16}
      fill="none"
      component="svg"
      focusable="false"
      strokeWidth={1.75}
      viewBox="0 0 16 16"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      sx={{
        transition: "transform 0.2s ease",
        transform: isExpanded ? "none" : "rotate(90deg)",
        "[dir='ltr'] &": { transform: isExpanded ? "none" : "rotate(-90deg)" },
      }}
    >
      <path d="M4 6l4 4 4-4" />
    </Box>
  </ButtonBase>
);

export default ApartmentExpandToggle;
