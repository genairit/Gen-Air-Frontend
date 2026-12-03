import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../../components/Button/Button";
import WaitingReasonBanner from "./WaitingReasonBanner";
import ProjectStageSelector from "./ProjectStageSelector";
import { theme } from "../../../constants/theme.constants";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { useSessionUser } from "../../../store/session.store";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import { formatStageLabel } from "../../../utilities/text.utility";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import ProjectHeader from "../../../components/ProjectHeader/ProjectHeader";
import { PROJECT_PAGE_COPY } from "../../../constants/project-page.constant";
import { isWaitingForResponseStage } from "../../../utilities/stage-reason.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { buildCustomerPath, buildEditProjectPath } from "../../../utilities/route.utility";

interface IProjectPageHeaderProps {
  project: IApiProject;
  children?: ReactNode;
}

const ProjectPageHeader: FC<IProjectPageHeaderProps> = ({ project, children }) => {
  const navigate = useNavigate();
  const sessionUser = useSessionUser();
  const canEdit = hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE);
  const canChangeStage = hasPermission(sessionUser, PERMISSIONS.PROJECTS_STATUS_CHANGE);
  const customerName = project.customer?.name ?? project.customerName;
  const canOpenCustomer =
    project.customerId && hasPermission(sessionUser, PERMISSIONS.CUSTOMERS_READ);
  const address = [project.address, project.addressCity].filter(Boolean).join(", ");
  const stageControl = canChangeStage ? <ProjectStageSelector project={project} /> : null;
  const stageNote = isWaitingForResponseStage(project.stageId) ? (
    <WaitingReasonBanner project={project} />
  ) : null;

  return (
    <ProjectHeader
      title={project.name}
      stageNote={stageNote}
      projectId={project.code}
      stageControl={stageControl}
      stage={formatStageLabel(project.stage?.name ?? "")}
      stageDotColor={project.stage?.color ?? theme.palette.primary}
      locationLabel={address !== project.name ? address : undefined}
      breadcrumb={
        <>
          <Link to={ROUTE_PATHS.BOARD}>תיקים</Link>
          {project.projectType?.name && <Box component="span">‹ {project.projectType.name}</Box>}
        </>
      }
      customer={
        canOpenCustomer && project.customerId && customerName ? (
          <Link to={buildCustomerPath(project.customerId)}>{customerName}</Link>
        ) : (
          customerName
        )
      }
      actions={
        <>
          {canEdit && (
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
  );
};

export default ProjectPageHeader;
