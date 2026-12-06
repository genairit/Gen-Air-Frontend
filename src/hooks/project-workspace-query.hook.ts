import {
  PROJECT_TABS,
  PROJECT_TAB_PARAM,
  PROJECT_FILE_VIEWS,
  type ProjectFileView,
  PROJECT_FILE_VIEW_PARAM,
} from "../constants/project-workspace.constant";

import { useCallback } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

export const useProjectWorkspaceQuery = () => {
  const location = useLocation();
  const [params, setParams] = useSearchParams();

  // Another control can navigate before this one re-renders with the new query.
  const currentParams = useCallback(
    () =>
      new URLSearchParams(
        globalThis.window?.location?.pathname === location.pathname
          ? window.location.search
          : params,
      ),
    [location.pathname, params],
  );

  const update = useCallback(
    (key: string, value: string, replace = false) => {
      const next = currentParams();
      if ((next.get(key) ?? "") === value) return;
      if (key === PROJECT_TAB_PARAM) next.delete(PROJECT_FILE_VIEW_PARAM);
      if (value) next.set(key, value);
      else next.delete(key);
      setParams(next, { replace, state: location.state, preventScrollReset: true });
    },
    [currentParams, setParams, location.state],
  );

  const openFiles = useCallback(
    (view: ProjectFileView = PROJECT_FILE_VIEWS.drive.id, replace = false) => {
      const next = currentParams();
      const previous = next.toString();
      next.set(PROJECT_TAB_PARAM, PROJECT_TABS.files.id);
      if (view === PROJECT_FILE_VIEWS.review.id) next.set(PROJECT_FILE_VIEW_PARAM, view);
      else next.delete(PROJECT_FILE_VIEW_PARAM);
      if (next.toString() !== previous) {
        setParams(next, { replace, state: location.state, preventScrollReset: true });
      }
    },
    [currentParams, setParams, location.state],
  );

  return { params, update, openFiles };
};
