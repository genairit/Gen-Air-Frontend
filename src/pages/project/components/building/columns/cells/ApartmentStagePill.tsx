import { useState, type FC } from "react";
import Dot from "../../../../../../components/Dot/Dot";
import { Box, ButtonBase, Menu, MenuItem } from "@mui/material";
import { theme } from "../../../../../../constants/theme.constants";
import { findStage } from "../../../../../../utilities/apartment.utility";
import { REDUCED_MOTION_QUERY } from "../../../../../../constants/layout.constant";
import { APARTMENT_ROW_COPY } from "../../../../../../constants/apartment.constant";
import type { IApiProject, IApiProjectStage } from "../../../../../../interfaces/api.interface";

interface IApartmentStagePillProps {
  isPending: boolean;
  apartment: IApiProject;
  stages: IApiProjectStage[];
  onSelect: (stageId: string) => void;
}

const CHECK_MARK = "✓";

const ApartmentStagePill: FC<IApartmentStagePillProps> = ({
  stages,
  apartment,
  isPending,
  onSelect,
}) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const stage = findStage(stages, apartment.stageId);
  const close = () => setAnchor(null);

  return (
    <>
      <ButtonBase
        aria-haspopup="menu"
        disabled={isPending}
        aria-expanded={anchor !== null}
        onClick={event => setAnchor(event.currentTarget)}
        aria-label={`${APARTMENT_ROW_COPY.CHANGE_STATUS}: ${stage?.name ?? ""}`}
        sx={{
          gap: "8px",
          height: 26,
          fontSize: 12,
          fontWeight: 600,
          padding: "0 10px",
          whiteSpace: "nowrap",
          color: theme.palette.charcoal,
          borderRadius: theme.radius.pill,
          fontFamily: theme.font.body,
          backgroundColor: anchor ? theme.palette.airBlue : "transparent",
          transition: "background-color 0.16s ease",
          "&:hover": { backgroundColor: theme.palette.surfaceHover },
          "&:focus-visible": {
            outlineOffset: 2,
            boxShadow: theme.glass.focus,
            outline: `2px solid ${theme.palette.primary}`,
          },
          "&.Mui-disabled": { opacity: 0.6 },
          [`@media ${REDUCED_MOTION_QUERY}`]: { transition: "none" },
        }}
      >
        <Dot color={stage?.color ?? theme.palette.statusGray} />
        {stage?.name ?? APARTMENT_ROW_COPY.EMPTY}
        <Box
          width={10}
          aria-hidden
          height={10}
          fill="none"
          component="svg"
          strokeWidth={2}
          focusable="false"
          viewBox="0 0 16 16"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          sx={{ color: theme.palette.textMuted, flexShrink: 0 }}
        >
          <path d="M4 6l4 4 4-4" />
        </Box>
      </ButtonBase>
      <Menu
        onClose={close}
        anchorEl={anchor}
        open={anchor !== null}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 160,
              borderRadius: theme.radius.badge,
              border: `1px solid ${theme.glass.border}`,
              boxShadow: theme.glass.shadow,
            },
          },
          list: { "aria-label": APARTMENT_ROW_COPY.CHANGE_STATUS, sx: { p: 0.5 } },
        }}
      >
        {stages.map(option => (
          <MenuItem
            key={option.id}
            selected={option.id === apartment.stageId}
            onClick={() => {
              close();
              if (option.id !== apartment.stageId) {
                onSelect(option.id);
              }
            }}
            sx={{
              gap: "10px",
              minHeight: 34,
              fontSize: 13,
              fontWeight: 600,
              borderRadius: "10px",
              "&.Mui-selected": { backgroundColor: theme.palette.airBlue },
              "&:hover, &.Mui-focusVisible": { backgroundColor: theme.palette.surfaceHover },
            }}
          >
            <Dot color={option.color ?? theme.palette.statusGray} />
            <Box component="span" sx={{ flex: 1 }}>
              {option.name}
            </Box>
            {option.id === apartment.stageId && (
              <Box aria-hidden component="span" sx={{ color: theme.palette.primary }}>
                {CHECK_MARK}
              </Box>
            )}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default ApartmentStagePill;
