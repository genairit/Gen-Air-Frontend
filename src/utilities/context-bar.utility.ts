import { matchPath } from "react-router-dom";
import { hasPermission } from "./permission.utility";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { PERMISSIONS } from "../constants/permission.constant";
import { CONTEXT_BAR_COPY } from "../constants/context-bar.constant";
import type { IApiAuthorizedUser } from "../interfaces/api.interface";
import { buildProjectPath, buildCustomerPath } from "./route.utility";
import { buildProjectQuotationCreatePath } from "../constants/navigation.constant";

export const CASE_DRAWER_PARAM = "case";

export interface IContextRoute {
  projectId: string | null;
  customerId: string | null;
}

export interface IContextCrumb {
  label: string;
  to: string | null;
}

export interface IContextAction {
  to: string;
  label: string;
  isPrimary: boolean;
  id: "case" | "customer" | "quotation" | "project";
}

/** The project or client the current page is about (an apartment is a project of its own). */
export const resolveContextRoute = (pathname: string): IContextRoute => {
  // "new" is a form, not an id: there is no record to describe yet
  if (
    matchPath(ROUTE_PATHS.NEW_PROJECT, pathname) ||
    matchPath(ROUTE_PATHS.NEW_APARTMENT, pathname)
  ) {
    return { projectId: null, customerId: null };
  }
  const apartment = matchPath(ROUTE_PATHS.APARTMENT, pathname);
  const project =
    matchPath(ROUTE_PATHS.PROJECT, pathname) ??
    matchPath(ROUTE_PATHS.EDIT_PROJECT, pathname) ??
    matchPath(ROUTE_PATHS.PROJECT_QUOTATION_CREATE, pathname);
  const customer = matchPath(ROUTE_PATHS.CUSTOMER, pathname);

  return {
    projectId: apartment?.params.apartmentId ?? project?.params.projectId ?? null,
    customerId: customer?.params.customerId ?? null,
  };
};

interface ICrumbProject {
  id: string;
  name: string;
  customer?: { id: string; name: string } | null;
  parentProject?: { id: string; name: string } | null;
}

/** Building · apartment · client, each a link except the page the user is on. */
export const buildContextCrumbs = (project: ICrumbProject | null): IContextCrumb[] => {
  if (!project) return [];
  const crumbs: IContextCrumb[] = [];
  if (project.parentProject) {
    crumbs.push({
      label: project.parentProject.name,
      to: buildProjectPath(project.parentProject.id),
    });
  }
  crumbs.push({ label: project.name, to: buildProjectPath(project.id) });
  if (project.customer) {
    crumbs.push({ label: project.customer.name, to: buildCustomerPath(project.customer.id) });
  }

  return crumbs;
};

const HIDDEN_ACTION_ROUTES = [ROUTE_PATHS.CATALOGUE, ROUTE_PATHS.LOGIN];

export const buildContextActions = (
  user: IApiAuthorizedUser | null,
  pathname: string,
  context: IContextRoute,
): IContextAction[] => {
  if (HIDDEN_ACTION_ROUTES.some(route => matchPath(route, pathname))) return [];
  const actions: IContextAction[] = [];

  // The case drawer ("תיק לקוח") opens over the current project page: ?case=1 on the same path.
  if (
    context.projectId &&
    hasPermission(user, PERMISSIONS.PROJECTS_READ) &&
    hasPermission(user, PERMISSIONS.TASKS_READ)
  ) {
    actions.push({
      id: "case",
      isPrimary: false,
      label: CONTEXT_BAR_COPY.CASE,
      to: `${pathname}?${CASE_DRAWER_PARAM}=1`,
    });
  }
  if (hasPermission(user, PERMISSIONS.CUSTOMERS_CREATE)) {
    actions.push({
      id: "customer",
      isPrimary: false,
      to: ROUTE_PATHS.NEW_CUSTOMER,
      label: CONTEXT_BAR_COPY.NEW_CUSTOMER,
    });
  }
  if (context.projectId && hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE)) {
    actions.push({
      id: "quotation",
      isPrimary: false,
      label: CONTEXT_BAR_COPY.NEW_QUOTATION,
      to: buildProjectQuotationCreatePath(context.projectId),
    });
  }
  if (hasPermission(user, PERMISSIONS.PROJECTS_CREATE)) {
    actions.push({
      id: "project",
      isPrimary: true,
      to: ROUTE_PATHS.NEW_PROJECT,
      label: CONTEXT_BAR_COPY.NEW_PROJECT,
    });
  }

  return actions;
};
