import type { FC } from "react";
import { Box } from "@mui/material";
import Button from "../Button/Button";
import { useNavigate } from "react-router-dom";
import { useStyles } from "./ContextBar.style";
import type { IContextAction } from "../../utilities/context-bar.utility";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../Button/constants/button.constants";

interface IContextActionsProps {
  actions: IContextAction[];
}

const ContextActions: FC<IContextActionsProps> = ({ actions }) => {
  const styles = useStyles();
  const navigate = useNavigate();

  if (actions.length === 0) return null;

  return (
    <Box sx={styles.actions}>
      {actions.map(action => (
        <Button
          key={action.id}
          text={action.label}
          size={BUTTON_SIZES.COMPACT}
          onClick={() => navigate(action.to)}
          variant={action.isPrimary ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
        />
      ))}
    </Box>
  );
};

export default ContextActions;
