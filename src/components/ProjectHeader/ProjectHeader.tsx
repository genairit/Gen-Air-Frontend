import Card from "../Card/Card";
import Chip from "../Chip/Chip";
import Icon from "../Icon/Icon";
import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import IconTile from "../IconTile/IconTile";
import { useStyles } from "./ProjectHeader.style";
import { theme } from "../../constants/theme.constants";
import { SURFACE_DEPTHS } from "../../constants/surface.constant";
import { ICON_TILE_SIZES } from "../../constants/icon-tile.constant";
import { CHIP_SIZES, CHIP_VARIANTS } from "../../constants/chip.constant";
import { ICON_NAMES, type IconNameType } from "../../constants/icon.constant";

interface IProjectHeaderProps {
  title: string;
  stage: string;
  compact?: boolean;
  badge?: ReactNode;
  projectId?: string;
  actions: ReactNode;
  icon?: IconNameType;
  children?: ReactNode;
  syncCaption?: string;
  stageNote?: ReactNode;
  stageDotColor?: string;
  stageControl?: ReactNode;
}

const ProjectHeader: FC<IProjectHeaderProps> = ({
  icon,
  children,
  compact = false,
  badge,
  title,
  stage,
  projectId,
  syncCaption,
  actions,
  stageNote,
  stageControl,
  stageDotColor = theme.palette.statusBlue,
}) => {
  const styles = useStyles();

  return (
    <Card
      gap={compact ? "8px 12px" : "10px"}
      padding={compact ? "10px 14px" : "12px 16px"}
      depth={compact ? SURFACE_DEPTHS.FLAT : SURFACE_DEPTHS.RAISED}
      sx={compact ? [styles.card, styles.compactCard] : styles.card}
    >
      <Box sx={styles.identity}>
        {icon && <IconTile name={icon} size={ICON_TILE_SIZES.LARGE} depth={SURFACE_DEPTHS.INSET} />}
        <Box sx={styles.details}>
          <Box sx={styles.titleRow}>
            <Box component="h1" sx={compact ? [styles.title, styles.compactTitle] : styles.title}>
              {title}
            </Box>
            {projectId && <Chip isMonospace label={projectId} variant={CHIP_VARIANTS.INSET} />}
            {!compact &&
              (stageControl ?? (
                <Chip label={stage} size={CHIP_SIZES.MEDIUM} dotColor={stageDotColor} />
              ))}
            {badge}
          </Box>
          {syncCaption && (
            <Box component="span" sx={styles.caption}>
              <Icon size={20} name={ICON_NAMES.ERP} />
              {syncCaption}
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={compact ? [styles.actions, styles.compactActions] : styles.actions}>
        {compact && (stageControl ?? <Chip label={stage} dotColor={stageDotColor} />)}
        {actions}
      </Box>
      {stageNote && <Box sx={styles.stageNote}>{stageNote}</Box>}
      {children}
    </Card>
  );
};

export default ProjectHeader;
