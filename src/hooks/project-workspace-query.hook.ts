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

  const update = useCallback(
    (key: string, value: string, replace = false) => {
      if ((params.get(key) ?? "") === value) return;
      const next = new URLSearchParams(params);
      if (key === PROJECT_TAB_PARAM) next.delete(PROJECT_FILE_VIEW_PARAM);
      if (value) next.set(key, value);
      else next.delete(key);
      setParams(next, { replace, state: location.state, preventScrollReset: true });
    },
    [params, setParams, location.state],
  );

  const openFiles = useCallback(
    (view: ProjectFileView = PROJECT_FILE_VIEWS.drive.id, replace = false) => {
      const next = new URLSearchParams(params);
      next.set(PROJECT_TAB_PARAM, PROJECT_TABS.files.id);
      if (view === PROJECT_FILE_VIEWS.review.id) next.set(PROJECT_FILE_VIEW_PARAM, view);
      else next.delete(PROJECT_FILE_VIEW_PARAM);
      if (next.toString() !== params.toString()) {
        setParams(next, { replace, state: location.state, preventScrollReset: true });
      }
    },
    [params, setParams, location.state],
  );

  return { params, update, openFiles };
};
