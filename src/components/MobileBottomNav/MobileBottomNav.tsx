import type { FC } from "react";
import { useState } from "react";
import { useStyles } from "./MobileBottomNav.style";
import { mergeSx } from "../../utilities/sx.utility";
import MobileBottomNavItem from "./MobileBottomNavItem";
import { ICON_NAMES } from "../../constants/icon.constant";
import { Box, Drawer, type SxProps, type Theme } from "@mui/material";
import type { INavigationItem } from "../../interfaces/navigation-item.interface";

interface IMobileBottomNavProps {
  activeId: string;
  sx?: SxProps<Theme>;
  items: INavigationItem[];
  onSelect: (id: string) => void;
}

const VISIBLE_ITEMS = 4;
const MORE_ID = "__more";
const MORE_LABEL = "עוד";

/** Up to five entries show as they are; more than that: the first four plus an "עוד" button that opens the rest in a bottom sheet. */
const MobileBottomNav: FC<IMobileBottomNavProps> = ({ sx, items, activeId, onSelect }) => {
  const styles = useStyles();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const hasMore = items.length > VISIBLE_ITEMS + 1;
  const visible = hasMore ? items.slice(0, VISIBLE_ITEMS) : items;
  const overflow = hasMore ? items.slice(VISIBLE_ITEMS) : [];
  const moreItem: INavigationItem = { id: MORE_ID, label: MORE_LABEL, icon: ICON_NAMES.MORE };

  return (
    <Box
      component="nav"
      sx={mergeSx(styles.bar({ itemCount: visible.length + (hasMore ? 1 : 0) }), sx ?? null)}
    >
      {visible.map(item => (
        <MobileBottomNavItem
          item={item}
          key={item.id}
          isActive={item.id === activeId}
          onSelect={() => onSelect(item.id)}
        />
      ))}
      {hasMore && (
        <MobileBottomNavItem
          item={moreItem}
          onSelect={() => setIsSheetOpen(true)}
          isActive={overflow.some(item => item.id === activeId)}
        />
      )}
      <Drawer anchor="bottom" open={isSheetOpen} onClose={() => setIsSheetOpen(false)}>
        <Box role="menu" sx={styles.sheet} aria-label={MORE_LABEL}>
          {overflow.map(item => (
            <MobileBottomNavItem
              item={item}
              key={item.id}
              isActive={item.id === activeId}
              onSelect={() => {
                setIsSheetOpen(false);
                onSelect(item.id);
              }}
            />
          ))}
        </Box>
      </Drawer>
    </Box>
  );
};

export default MobileBottomNav;
