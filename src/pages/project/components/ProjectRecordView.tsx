import type { FC } from "react";
import { Box } from "@mui/material";
import ProjectJourney from "./ProjectJourney";
import ProjectOverview from "./ProjectOverview";
import ProjectTeamCard from "./ProjectTeamCard";
import { usePageStyles } from "../../page.style";
import ProjectPlansCard from "./ProjectPlansCard";
import ProjectPageHeader from "./ProjectPageHeader";
import ProjectIntakeCard from "./ProjectIntakeCard";
import ProjectTimelineCard from "./ProjectTimelineCard";
import ProjectCustomerCard from "./ProjectCustomerCard";
import ProjectBoqEstimates from "./ProjectBoqEstimates";
import ProjectFilesWorkspace from "./ProjectFilesWorkspace";
import ProjectEstimatesPanel from "./ProjectEstimatesPanel";
import ProjectQuotationsCard from "./ProjectQuotationsCard";
import { useSessionUser } from "../../../store/session.store";
import ProjectPlanUploadButton from "./ProjectPlanUploadButton";
import ProjectBillingPanel from "./billing/ProjectBillingPanel";
import ArchitectQuotationJenny from "./ArchitectQuotationJenny";
import ProjectProgressPanel from "./progress/ProjectProgressPanel";
import BuildingInheritedCard from "./building/BuildingInheritedCard";
import BuildingQuestionnaire from "./building/BuildingQuestionnaire";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import ProjectExecutionPanel from "./execution/ProjectExecutionPanel";
import { hasPermission } from "../../../utilities/permission.utility";
import ProjectEstimateCreateButton from "./ProjectEstimateCreateButton";
import BuildingApartmentsPanel from "./building/BuildingApartmentsPanel";
import ProjectQuotationCreateButton from "./ProjectQuotationCreateButton";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { toErpSyncCaption } from "../../../utilities/mappers/project.mapper";
import ProjectContacts from "../../../components/ProjectContacts/ProjectContacts";
import ProjectWorkspace from "../../../components/ProjectWorkspace/ProjectWorkspace";
import ProjectPeoplePanel from "../../../components/ProjectPeoplePanel/ProjectPeoplePanel";
import ProjectHeaderDetails from "../../../components/ProjectHeaderDetails/ProjectHeaderDetails";
import CustomerContactSummary from "../../../components/CustomerContacts/CustomerContactSummary";
import { getProjectKind, isAutomaticQuotationProject } from "../../../utilities/apartment.utility";

interface IProjectRecordViewProps {
  project: IApiProject;
}

const ProjectRecordView: FC<IProjectRecordViewProps> = ({ project }) => {
  const building = getProjectKind(project) === "building";
  const styles = usePageStyles();
  const sessionUser = useSessionUser();
  const fieldSet = project.projectType?.detailFieldSet ?? null;
  const canReadDrive = hasPermission(sessionUser, PERMISSIONS.DRIVE_READ);
  const canReadTasks = hasPermission(sessionUser, PERMISSIONS.TASKS_READ);
  const canEdit = hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE);
  const canReadQuotations = hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_READ);
  const canReadEstimates =
    isAutomaticQuotationProject(project) &&
    hasPermission(sessionUser, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const canImportWithoutDrive =
    !canReadDrive &&
    hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ) &&
    hasPermission(sessionUser, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canReadBoq = hasPermission(sessionUser, PERMISSIONS.PROJECT_BOQ_READ);
  const canReadProject = hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const canReadFile = canReadTasks && hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const headerDetails = (
    <ProjectHeaderDetails
      key={project.id}
      journey={canReadFile && <ProjectJourney projectId={project.id} />}
    >
      <>
        <Box sx={styles.grid({ minColumnWidth: 400, gap: "12px" })}>
          {building ? (
            <BuildingInheritedCard building={project} />
          ) : (
            <ProjectIntakeCard onEdit={null} project={project} />
          )}
          {building && canReadProject && (
            <BuildingQuestionnaire
              projectId={project.id}
              canEdit={hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE)}
            />
          )}
          {fieldSet && (
            <ProjectCustomerCard
              onEdit={null}
              project={project}
              fieldSet={fieldSet}
              typeName={project.projectType?.name ?? ""}
            />
          )}
        </Box>
        <Box component="p" sx={styles.caption}>
          {toErpSyncCaption(project.prioritySyncedAt)}
        </Box>
      </>
    </ProjectHeaderDetails>
  );
  const canDraw =
    canReadDrive &&
    hasPermission(sessionUser, PERMISSIONS.EXECUTION_PLANS_READ) &&
    hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const constraints = project.hasGeneralLightingCeilingLowering
    ? `הנמכת תקרה לתאורה כללית: ${project.generalLightingCeilingLoweringHeight ?? "גובה לא צוין"}`
    : undefined;
  const panels = [
    {
      ...PROJECT_TABS.overview,
      content: <ProjectOverview project={project} canDraw={canDraw} />,
    },
    ...(building
      ? [{ ...PROJECT_TABS.apartments, content: <BuildingApartmentsPanel project={project} /> }]
      : []),
    ...(building && canReadProject && canReadTasks
      ? [
          {
            ...PROJECT_TABS.progress,
            content: <ProjectProgressPanel projectId={project.id} />,
          },
        ]
      : []),
    ...(building && canReadProject
      ? [
          {
            ...PROJECT_TABS.execution,
            content: <ProjectExecutionPanel projectId={project.id} />,
          },
          {
            ...PROJECT_TABS.developerOrder,
            content: <ProjectBillingPanel canEdit={canEdit} projectId={project.id} />,
          },
        ]
      : []),
    ...(canReadEstimates
      ? [
          {
            ...PROJECT_TABS.estimates,
            action: (
              <Box sx={styles.row({ gap: "8px" })}>
                <ProjectEstimateCreateButton projectId={project.id} />
                {canImportWithoutDrive && (
                  <ArchitectQuotationJenny
                    canImport
                    key={project.id}
                    canRetry={false}
                    showPlans={false}
                    projectId={project.id}
                  />
                )}
              </Box>
            ),
            content: <ProjectEstimatesPanel projectId={project.id} />,
          },
        ]
      : []),
    ...(canReadQuotations
      ? [
          {
            ...PROJECT_TABS.quotations,
            action: <ProjectQuotationCreateButton project={project} />,
            content: <ProjectQuotationsCard projectId={project.id} />,
          },
          {
            ...PROJECT_TABS.orders,
            content: <ProjectQuotationsCard orders projectId={project.id} />,
          },
        ]
      : []),
    ...(canReadDrive
      ? [
          {
            ...PROJECT_TABS.files,
            content: (
              <ProjectFilesWorkspace
                canDraw={canDraw}
                projectId={project.id}
                constraints={constraints}
                shareWithApartments={building}
                automaticQuotation={isAutomaticQuotationProject(project)}
              />
            ),
          },
        ]
      : []),
    ...(canDraw
      ? [
          {
            ...PROJECT_TABS.plans,
            action: <ProjectPlanUploadButton projectId={project.id} />,
            content: <ProjectPlansCard projectId={project.id} constraints={constraints} />,
          },
        ]
      : []),
    ...(canReadBoq
      ? [
          {
            ...PROJECT_TABS.boq,
            content: <ProjectBoqEstimates projectId={project.id} />,
          },
        ]
      : []),
    {
      ...PROJECT_TABS.people,
      content: (
        <ProjectPeoplePanel
          team={<ProjectTeamCard members={project.members ?? []} />}
          contacts={
            <>
              {project.customer && hasPermission(sessionUser, PERMISSIONS.CUSTOMERS_READ) && (
                <CustomerContactSummary
                  contacts={
                    project.customer.primaryContact ? [project.customer.primaryContact] : []
                  }
                />
              )}
              <ProjectContacts canEdit={canEdit} projectId={project.id} />
            </>
          }
        />
      ),
    },
    { ...PROJECT_TABS.history, content: <ProjectTimelineCard projectId={project.id} /> },
  ];
  return (
    <ProjectWorkspace
      panels={panels}
      layout="project"
      defaultTab={PROJECT_TABS.overview.id}
      header={<ProjectPageHeader project={project}>{headerDetails}</ProjectPageHeader>}
    />
  );
};
export default ProjectRecordView;
