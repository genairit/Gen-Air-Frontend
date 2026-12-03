import { createStyles } from "../../create-styles";
import { theme } from "../../constants/theme.constants";
import { CENTERED_FLEX } from "../../styles/templates.style";

export const useStyles = () =>
  createStyles({
    action: {
      color: theme.palette.charcoal,
      border: `1px solid ${theme.glass.border}`,
      backgroundColor: theme.palette.surface,
    },
    iconCircle: {
      ...CENTERED_FLEX,
      width: 24,
      height: 24,
      flexShrink: 0,
      backgroundColor: theme.palette.surface,
    },
  });
