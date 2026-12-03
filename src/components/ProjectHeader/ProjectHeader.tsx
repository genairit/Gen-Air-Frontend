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
  projectId: string;
  badge?: ReactNode;
  actions: ReactNode;
  icon?: IconNameType;
  customer?: ReactNode;
  children?: ReactNode;
  syncCaption?: string;
  stageNote?: ReactNode;
  breadcrumb?: ReactNode;
  locationLabel?: string;
  stageDotColor?: string;
  stageControl?: ReactNode;
}

const ProjectHeader: FC<IProjectHeaderProps> = ({
  icon,
  children,
  badge,
  breadcrumb,
  locationLabel,
  customer,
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
      gap={breadcrumb ? "6px 10px" : "10px"}
      padding={breadcrumb ? "10px 14px" : "12px 16px"}
      depth={breadcrumb ? SURFACE_DEPTHS.FLAT : SURFACE_DEPTHS.RAISED}
      sx={breadcrumb ? [styles.card, styles.compactCard] : styles.card}
    >
      {breadcrumb && (
        <Box component="nav" sx={styles.breadcrumb} aria-label="ניווט לפרויקט">
          {breadcrumb}
        </Box>
      )}
      <Box sx={styles.identity}>
        {icon && <IconTile name={icon} size={ICON_TILE_SIZES.LARGE} depth={SURFACE_DEPTHS.INSET} />}
        <Box sx={styles.details}>
          <Box sx={styles.titleRow}>
            <Box
              component="h1"
              sx={breadcrumb ? [styles.title, styles.compactTitle] : styles.title}
            >
              {title}
            </Box>
            <Chip isMonospace label={projectId} variant={CHIP_VARIANTS.INSET} />
            {!breadcrumb &&
              (stageControl ?? (
                <Chip label={stage} size={CHIP_SIZES.MEDIUM} dotColor={stageDotColor} />
              ))}
            {badge}
          </Box>
          {(customer || locationLabel) && (
            <Box sx={styles.customer}>
              {customer}
              {locationLabel && (
                <Box component="span" sx={styles.location}>
                  {locationLabel}
                </Box>
              )}
            </Box>
          )}
          {syncCaption && (
            <Box component="span" sx={styles.caption}>
              <Icon size={20} name={ICON_NAMES.ERP} />
              {syncCaption}
            </Box>
          )}
        </Box>
      </Box>
      <Box sx={breadcrumb ? [styles.actions, styles.compactActions] : styles.actions}>
        {breadcrumb && (stageControl ?? <Chip label={stage} dotColor={stageDotColor} />)}
        {actions}
      </Box>
      {stageNote && <Box sx={styles.stageNote}>{stageNote}</Box>}
      {children}
    </Card>
  );
};

export default ProjectHeader;
