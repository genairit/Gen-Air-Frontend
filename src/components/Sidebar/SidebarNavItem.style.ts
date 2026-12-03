import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { CENTERED_FLEX } from "../../styles/templates.style";

const { palette } = theme;

const ACTIVE_ITEM_STYLE = {
  color: palette.primary,
  backgroundColor: palette.airBlue,
};

const IDLE_ITEM_STYLE = {
  color: palette.charcoal,
  backgroundColor: "transparent",
  "&:hover": { backgroundColor: palette.surfaceHover },
};

export const useStyles = () =>
  createStyles({
    item: ({ isActive }: { isActive: boolean }) => (isActive ? ACTIVE_ITEM_STYLE : IDLE_ITEM_STYLE),
    iconCircle: ({ isActive }: { isActive: boolean }) => ({
      ...CENTERED_FLEX,
      width: 24,
      height: 28,
      flexShrink: 0,
      opacity: isActive ? 1 : 0.8,
    }),
    label: {
      flex: 1,
      textAlign: "start",
    },
  });
