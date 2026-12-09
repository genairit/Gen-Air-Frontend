import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import { useStyles } from "./TopBar.style";
import UserMenuButton from "./UserMenuButton";
import GlobalSearch from "../GlobalSearch/GlobalSearch";
import type { IPerson } from "../../interfaces/person.interface";
import type { UserRoleType } from "../../constants/user-role.constant";

interface ITopBarProps {
  title: string;
  user: IPerson;
  subtitle?: string;
  crumbs?: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  activeRole: UserRoleType;
  titleComponent?: "h1" | "b";
  assignedRoles: UserRoleType[];
  onRoleChange: (role: UserRoleType) => Promise<void>;
}

const TopBar: FC<ITopBarProps> = ({
  title,
  subtitle,
  user,
  leading,
  crumbs,
  actions,
  titleComponent = "b",
  activeRole,
  assignedRoles,
  onRoleChange,
}) => {
  const styles = useStyles();
  const titleElement = (
    <Box sx={styles.titleBlock}>
      <Box sx={styles.title} component={titleComponent}>
        {title}
      </Box>
      {subtitle && <Box sx={styles.subtitle}>{subtitle}</Box>}
    </Box>
  );

  return (
    <Box sx={styles.bar} component="header">
      {leading ?? titleElement}
      {crumbs}
      <Box sx={styles.spacer} />
      {actions}
      <GlobalSearch />
      <UserMenuButton
        user={user}
        activeRole={activeRole}
        onRoleChange={onRoleChange}
        assignedRoles={assignedRoles}
      />
    </Box>
  );
};

export default TopBar;
