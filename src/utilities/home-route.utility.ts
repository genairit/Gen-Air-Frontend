import { hasPermission } from "./permission.utility";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { PERMISSIONS } from "../constants/permission.constant";

type TPermissionHolder = Parameters<typeof hasPermission>[0];

/** Where a user without task access lands: billing users on the dashboard, everyone else on the board. */
export const homeRedirectFor = (user: TPermissionHolder) =>
  hasPermission(user, PERMISSIONS.PAYMENTS_RECORD) && hasPermission(user, PERMISSIONS.PROJECTS_READ)
    ? ROUTE_PATHS.DASHBOARD
    : ROUTE_PATHS.BOARD;
