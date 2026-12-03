import {
  buildEstimateDetailPath,
  buildProjectEstimatesPath,
} from "../../utilities/engineering-estimate.utility";

import {
  ESTIMATE_PARAM,
  ESTIMATE_CREATE_PROJECT_PARAM,
} from "../../constants/engineering-estimate.constant";

import { usePageStyles } from "../page.style";
import { Box, Typography } from "@mui/material";
import Button from "../../components/Button/Button";
import { useEffect, useState, type FC } from "react";
import EstimateJenny from "./components/EstimateJenny";
import { useSessionUser } from "../../store/session.store";
import { ROUTE_PATHS } from "../../constants/routes.constant";
import EstimateWorkspace from "./components/EstimateWorkspace";
import EstimateCreateForm from "./components/EstimateCreateForm";
import { useEstimateStyles } from "./engineering-estimates.style";
import { PERMISSIONS } from "../../constants/permission.constant";
import InlineError from "../../components/InlineError/InlineError";
import { hasPermission } from "../../utilities/permission.utility";
import { useProjectQuery } from "../../hooks/queries/project.query";
import LoadingState from "../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { useEstimateQuery } from "../../hooks/engineering-estimate.hook";
import { BUTTON_VARIANTS } from "../../components/Button/constants/button.constants";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { IEngineeringEstimate } from "../../interfaces/engineering-estimate.interface";
import { WorkspaceToolbarContext } from "../../components/ProjectWorkspace/WorkspaceToolbar.context";

const EngineeringEstimatesPage: FC = () => {
  const styles = usePageStyles();
  const estimateStyles = useEstimateStyles();
  const user = useSessionUser();
  const navigate = useNavigate();
  const { state, pathname, search } = useLocation();
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const [estimateDirty, setEstimateDirty] = useState(false);
  const [creatingDirty, setCreatingDirty] = useState(false);
  const [params] = useSearchParams();
  const estimateId = params.get(ESTIMATE_PARAM);
  const createProjectId = estimateId ? null : params.get(ESTIMATE_CREATE_PROJECT_PARAM);
  const detail = useEstimateQuery(estimateId);
  const estimate = detail.data;
  useEffect(() => {
    if (estimate && state?.editEstimate === estimate.id) {
      void navigate(
        { pathname, search },
        { replace: true, state: { ...state, editEstimate: undefined } },
      );
    }
  }, [estimate, navigate, pathname, search, state]);
  const canEdit = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canBrowse = hasPermission(user, PERMISSIONS.DRIVE_READ);
  const canCreate = canEdit && hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const projectId = estimate?.projectId ?? createProjectId;
  const hasReturnPath =
    projectId &&
    state?.estimateProject === projectId &&
    typeof state.returnPath === "string" &&
    state.returnPath.startsWith("/projects/");
  const project = useProjectQuery(hasReturnPath ? null : (projectId ?? null));
  const backPath = hasReturnPath
    ? state.returnPath
    : projectId
      ? buildProjectEstimatesPath(projectId, project.data?.parentProjectId)
      : ROUTE_PATHS.BOARD;
  const showLoading = Boolean(estimateId) && detail.isPending;
  const showError = Boolean(estimateId) && detail.isError;
  const showJenny = canEdit && Boolean(createProjectId || estimate);
  const retry = async (): Promise<void> => {
    await detail.refetch();
  };
  const cancelCreate = (): void => {
    navigate(backPath, { replace: true, state: { focusEstimateCreate: true } });
  };
  const openCreated = (created: IEngineeringEstimate): void => {
    navigate(buildEstimateDetailPath(created.id), { replace: true });
  };

  if (!estimateId && !(createProjectId && canCreate)) {
    return <Navigate replace to={backPath} />;
  }

  return (
    <Box sx={styles.page}>
      <Box sx={styles.header}>
        <Typography component="h1" sx={estimateStyles.title}>
          {createProjectId ? "כתב כמויות חדש" : (estimate?.name ?? "כתב כמויות")}
        </Typography>
        {estimateId && (
          <Box ref={setToolbar} sx={estimateStyles.headerActions}>
            <Button
              variant={BUTTON_VARIANTS.SECONDARY}
              text={projectId ? "חזרה לכתבי הכמויות בפרויקט" : "חזרה לתיקים"}
              onClick={() =>
                navigate(backPath, { state: { buildingSearch: state?.buildingSearch } })
              }
            />
          </Box>
        )}
      </Box>
      {createProjectId && (
        <EstimateCreateForm
          key={createProjectId}
          onCreated={openCreated}
          onCancel={cancelCreate}
          projectId={createProjectId}
          onDirtyChange={setCreatingDirty}
        />
      )}
      {showLoading && <LoadingState />}
      {showError && (
        <Box sx={styles.stack({ gap: "12px" })}>
          <InlineError message={getApiErrorMessage(detail.error)} />
          <Button text="נסו שוב" onClick={retry} />
        </Box>
      )}
      {estimate && (
        <WorkspaceToolbarContext.Provider value={toolbar}>
          <EstimateWorkspace
            key={estimate.id}
            canEdit={canEdit}
            estimate={estimate}
            onDirtyChange={setEstimateDirty}
            initialEditing={canEdit && state?.editEstimate === estimate.id}
            canExportToDrive={
              canEdit &&
              hasPermission(user, PERMISSIONS.DRIVE_UPLOAD) &&
              hasPermission(user, PERMISSIONS.PROJECTS_READ)
            }
          />
        </WorkspaceToolbarContext.Provider>
      )}
      {showJenny && (
        <EstimateJenny
          projectId={projectId}
          canBrowse={canBrowse}
          onCreated={openCreated}
          estimate={estimate ?? null}
          suspended={creatingDirty || estimateDirty}
        />
      )}
    </Box>
  );
};

export default EngineeringEstimatesPage;
