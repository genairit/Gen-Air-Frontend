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

import { type ReactNode, useEffect } from "react";
import ProjectDriveCard from "./ProjectDriveCard";
import Button from "../../../components/Button/Button";
import EngineeringDrawingPanel from "./EngineeringDrawingPanel";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { useProjectWorkspaceQuery } from "../../../hooks/project-workspace-query.hook";

interface IProjectFilesWorkspaceProps {
  canDraw: boolean;
  projectId: string;
  constraints?: string;
  children?: ReactNode;
  shareWithApartments?: boolean;
}

const ProjectFilesWorkspace = ({
  canDraw,
  projectId,
  constraints,
  children,
  shareWithApartments = false,
}: IProjectFilesWorkspaceProps) => {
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
        shareWithApartments={shareWithApartments}
        reviewAction={
          canDraw && (
            <Button
              text="אישור תוכניות"
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => openFiles("review", true)}
            />
          )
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
          buttons={{ primary: { text: "סגירה", onClick: closeReview } }}
          content={<EngineeringDrawingPanel projectId={projectId} constraints={constraints} />}
        />
      )}
    </>
  );
};
export default ProjectFilesWorkspace;
