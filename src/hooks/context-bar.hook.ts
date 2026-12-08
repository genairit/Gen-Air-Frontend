import {
  buildContextCrumbs,
  buildContextActions,
  resolveContextRoute,
} from "../utilities/context-bar.utility";

import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useSessionUser } from "../store/session.store";
import { useProjectQuery } from "./queries/project.query";

/** Breadcrumbs and the "new …" actions for the page the user is on. */
export const useContextBar = () => {
  const { pathname } = useLocation();
  const user = useSessionUser();
  const context = useMemo(() => resolveContextRoute(pathname), [pathname]);
  const project = useProjectQuery(context.projectId).data ?? null;

  return {
    crumbs: buildContextCrumbs(context.projectId ? project : null),
    actions: buildContextActions(user, pathname, context),
  };
};
