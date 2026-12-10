import { hasPermission } from "./permission.utility";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { PERMISSIONS } from "../constants/permission.constant";

type TPermissionHolder = Parameters<typeof hasPermission>[0];

/** Where a user without task access lands: billing users on the dashboard, everyone else on the board. */
export const homeRedirectFor = (user: TPermissionHolder) =>
  hasPermission(user, PERMISSIONS.PAYMENTS_RECORD) && hasPermission(user, PERMISSIONS.PROJECTS_READ)
    ? ROUTE_PATHS.DASHBOARD
    : ROUTE_PATHS.BOARD;

const isBilling = (user: TPermissionHolder) =>
  hasPermission(user, PERMISSIONS.PAYMENTS_RECORD) &&
  hasPermission(user, PERMISSIONS.PROJECTS_READ);

/**
 * The first landing of a session on "/": billing users start on the dashboard like the prototype
 * (empty address → לוח בקרה); once they have landed, "/" is "התיקים שלי" again so the nav entry works.
 * Returns null when the page itself should show.
 */
export const firstLandingRedirectFor = (user: TPermissionHolder, alreadyLanded: boolean) =>
  !alreadyLanded && isBilling(user) ? ROUTE_PATHS.DASHBOARD : null;
