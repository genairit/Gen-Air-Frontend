import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import ProjectRulesBar from "./ProjectRulesBar";
import ProjectPhasePill from "./ProjectPhasePill";
import Button from "../../../components/Button/Button";
import WaitingReasonBanner from "./WaitingReasonBanner";
import ProjectStageSelector from "./ProjectStageSelector";
import { theme } from "../../../constants/theme.constants";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { useSessionUser } from "../../../store/session.store";
import { formatStageLabel } from "../../../utilities/text.utility";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import { buildEditProjectPath } from "../../../utilities/route.utility";
import { PROJECT_PHASES } from "../../../constants/project-phase.constant";
import ProjectHeader from "../../../components/ProjectHeader/ProjectHeader";
import { PROJECT_PAGE_COPY } from "../../../constants/project-page.constant";
import { isWaitingForResponseStage } from "../../../utilities/stage-reason.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { useSetProjectArchivedMutation } from "../../../hooks/mutations/project.mutation";

interface IProjectPageHeaderProps {
  project: IApiProject;
  children?: ReactNode;
}

const ProjectPageHeader: FC<IProjectPageHeaderProps> = ({ project, children }) => {
  const navigate = useNavigate();
  const sessionUser = useSessionUser();
  const canEdit = hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE);
  const canChangeStage = hasPermission(sessionUser, PERMISSIONS.PROJECTS_STATUS_CHANGE);
  const archive = useSetProjectArchivedMutation();
  const canArchive =
    hasPermission(sessionUser, PERMISSIONS.SETTINGS_MANAGE) && project.parentProjectId === null;
  const isDone = project.phase === PROJECT_PHASES.DONE;
  const stageControl =
    canChangeStage && !isDone ? <ProjectStageSelector project={project} /> : null;
  const stageNote = project.archivedAt ? (
    <Box component="span">{PROJECT_PAGE_COPY.ARCHIVED_NOTICE}</Box>
  ) : project.phase === PROJECT_PHASES.DONE ? (
    <Box component="span">{PROJECT_PAGE_COPY.DONE_NOTICE}</Box>
  ) : isWaitingForResponseStage(project.stageId) ? (
    <WaitingReasonBanner project={project} />
  ) : null;

  return (
    <>
      <ProjectHeader
        compact
        title={project.name}
        stageNote={stageNote}
        stageControl={stageControl}
        stage={formatStageLabel(project.stage?.name ?? "")}
        stageDotColor={project.stage?.color ?? theme.palette.primary}
        actions={
          <>
            <ProjectPhasePill project={project} canEdit={canEdit} />
            {canArchive && (
              <Button
                size="compact"
                disabled={archive.isPending}
                variant={BUTTON_VARIANTS.NEUTRAL}
                text={project.archivedAt ? PROJECT_PAGE_COPY.UNARCHIVE : PROJECT_PAGE_COPY.ARCHIVE}
                onClick={() =>
                  archive.mutate({ projectId: project.id, archived: !project.archivedAt })
                }
              />
            )}
            {canEdit && !isDone && (
              <Button
                icon={ICON_NAMES.EDIT}
                size="compact"
                text={PROJECT_PAGE_COPY.EDIT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => navigate(buildEditProjectPath(project.id))}
              />
            )}
          </>
        }
      >
        {children}
      </ProjectHeader>
      <ProjectRulesBar project={project} />
    </>
  );
};

export default ProjectPageHeader;
