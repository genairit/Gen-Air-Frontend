import {
  PROJECT_TAB_PARAM,
  LEGACY_DRAWING_TAB,
  PROJECT_REVIEW_QUERY,
  PROJECT_FILE_VIEW_PARAM,
} from "../../../constants/project-workspace.constant";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import ProjectDriveCard from "./ProjectDriveCard";
import { type ReactNode, useEffect } from "react";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import ArchitectQuotationJenny from "./ArchitectQuotationJenny";
import EngineeringDrawingPanel from "./EngineeringDrawingPanel";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { useProjectWorkspaceQuery } from "../../../hooks/project-workspace-query.hook";

interface IProjectFilesWorkspaceProps {
  canDraw: boolean;
  projectId: string;
  constraints?: string;
  children?: ReactNode;
  automaticQuotation?: boolean;
  shareWithApartments?: boolean;
}

const ProjectFilesWorkspace = ({
  canDraw,
  automaticQuotation = false,
  projectId,
  constraints,
  children,
  shareWithApartments = false,
}: IProjectFilesWorkspaceProps) => {
  const user = useSessionUser();
  const canReadEstimate = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const canReadAnalysis =
    hasPermission(user, PERMISSIONS.PROJECTS_READ) &&
    (canReadEstimate || hasPermission(user, PERMISSIONS.QUOTATIONS_READ));
  const quoteVisible = automaticQuotation && canReadAnalysis;
  const canImport =
    automaticQuotation &&
    canReadEstimate &&
    hasPermission(user, PERMISSIONS.PROJECTS_READ) &&
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canRetry =
    canReadEstimate &&
    hasPermission(user, PERMISSIONS.DRIVE_READ) &&
    hasPermission(user, PERMISSIONS.DRIVE_UPLOAD) &&
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const { params, openFiles } = useProjectWorkspaceQuery();
  const tab = params.get(PROJECT_TAB_PARAM);
  const legacy = tab === LEGACY_DRAWING_TAB;
  const review =
    canDraw &&
    (legacy ||
      (tab === PROJECT_REVIEW_QUERY[PROJECT_TAB_PARAM] &&
        params.get(PROJECT_FILE_VIEW_PARAM) === PROJECT_REVIEW_QUERY[PROJECT_FILE_VIEW_PARAM]));

  useEffect(() => {
    if (legacy) openFiles(canDraw ? "review" : "drive", true);
  }, [legacy, canDraw, openFiles]);

  const closeReview = () => openFiles("drive", true);
  return (
    <>
      <ProjectDriveCard
        projectId={projectId}
        automaticQuotation={automaticQuotation}
        shareWithApartments={shareWithApartments}
        reviewAction={
          <>
            {(quoteVisible || canImport) && (
              <ArchitectQuotationJenny
                key={projectId}
                projectId={projectId}
                canRetry={quoteVisible && canRetry}
                showPlans={quoteVisible}
                canImport={canImport}
              />
            )}
            {canDraw && (
              <Button
                text="אישור תוכניות"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => openFiles("review", true)}
              />
            )}
          </>
        }
      />
      {children}
      {review && (
        <GenericPopup
          open
          maxWidth="lg"
          align="start"
          title="אישור תוכניות"
          onClose={closeReview}
          closeAfterAction={false}
          buttons={{ primary: { text: "סיום", onClick: closeReview } }}
          content={<EngineeringDrawingPanel projectId={projectId} constraints={constraints} />}
        />
      )}
    </>
  );
};
export default ProjectFilesWorkspace;
