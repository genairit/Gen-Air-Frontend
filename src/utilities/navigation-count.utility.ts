import { ROUTE_PATHS } from "../constants/routes.constant";
import type { INavCounts } from "../services/nav-counts.service";
import type { INavigationItem } from "../interfaces/navigation-item.interface";

const COUNT_KEY_BY_ROUTE: Record<string, keyof INavCounts> = {
  [ROUTE_PATHS.HOME]: "tasks",
  [ROUTE_PATHS.BOARD]: "projects",
  [ROUTE_PATHS.TASKS]: "tasks",
  [ROUTE_PATHS.CUSTOMERS]: "customers",
  [ROUTE_PATHS.CONTACTS]: "contacts",
  [ROUTE_PATHS.QUOTATIONS]: "quotations",
  [ROUTE_PATHS.CATALOGUE]: "catalogue",
  [ROUTE_PATHS.PLANS]: "plans",
};

export const withNavigationCounts = (
  items: INavigationItem[],
  counts: INavCounts | undefined,
): INavigationItem[] =>
  items.map(item => {
    const key = COUNT_KEY_BY_ROUTE[item.id];
    return key && counts ? { ...item, count: counts[key] } : item;
  });
