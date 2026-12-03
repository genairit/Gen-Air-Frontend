import {
  PROJECT_TAB_PARAM,
  LEGACY_DRAWING_TAB,
  PROJECT_FILE_VIEWS,
  PROJECT_FILE_VIEW_PARAM,
} from "../../../constants/project-workspace.constant";

import { Box } from "@mui/material";
import Tabs from "../../../components/Tabs/Tabs";
import ProjectDriveCard from "./ProjectDriveCard";
import { type ReactNode, useState, useEffect } from "react";
import EngineeringDrawingPanel from "./EngineeringDrawingPanel";
import { TABS_VARIANTS } from "../../../constants/tabs.constant";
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
  const legacy = params.get(PROJECT_TAB_PARAM) === LEGACY_DRAWING_TAB;
  const review =
    canDraw && (legacy || params.get(PROJECT_FILE_VIEW_PARAM) === PROJECT_FILE_VIEWS.review.id);
  useEffect(() => {
    if (legacy)
      openFiles(canDraw ? PROJECT_FILE_VIEWS.review.id : PROJECT_FILE_VIEWS.drive.id, true);
  }, [legacy, canDraw, openFiles]);
  const [visitedDrive, setVisitedDrive] = useState(!review);
  const [visitedReview, setVisitedReview] = useState(review);
  if (review && !visitedReview) setVisitedReview(true);
  if (!review && !visitedDrive) setVisitedDrive(true);

  return (
    <>
      {canDraw && (
        <Box sx={{ mb: 1, display: "flex" }}>
          <Tabs
            ariaLabel="תצוגת קבצים"
            variant={TABS_VARIANTS.PILLS}
            items={Object.values(PROJECT_FILE_VIEWS)}
            activeId={review ? PROJECT_FILE_VIEWS.review.id : PROJECT_FILE_VIEWS.drive.id}
            onChange={id =>
              openFiles(
                id === PROJECT_FILE_VIEWS.review.id
                  ? PROJECT_FILE_VIEWS.review.id
                  : PROJECT_FILE_VIEWS.drive.id,
              )
            }
          />
        </Box>
      )}
      {visitedDrive && (
        <Box hidden={review}>
          <ProjectDriveCard projectId={projectId} shareWithApartments={shareWithApartments} />
          {children}
        </Box>
      )}
      {canDraw && visitedReview && (
        <Box hidden={!review}>
          <EngineeringDrawingPanel projectId={projectId} constraints={constraints} />
        </Box>
      )}
    </>
  );
};
export default ProjectFilesWorkspace;
