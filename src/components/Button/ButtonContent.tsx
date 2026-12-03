import type { FC } from "react";
import Icon from "../Icon/Icon";
import { Box } from "@mui/material";
import { useStyles } from "./ButtonContent.style";
import type { IconNameType } from "../../constants/icon.constant";

interface IButtonContentProps {
  text?: string;
  iconColor: string;
  icon?: IconNameType;
}

const ButtonContent: FC<IButtonContentProps> = ({ text, icon, iconColor }) => {
  const styles = useStyles();

  if (!icon) {
    return text;
  }

  return (
    <Box component="span" sx={styles.content}>
      <Icon name={icon} color={iconColor} size={text ? 18 : 20} />
      {text}
    </Box>
  );
};

export default ButtonContent;
