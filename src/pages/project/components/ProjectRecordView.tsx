import type { FC } from "react";
import { Box } from "@mui/material";
import ProjectTeamCard from "./ProjectTeamCard";
import { usePageStyles } from "../../page.style";
import ProjectDriveCard from "./ProjectDriveCard";
import ProjectTasksCard from "./ProjectTasksCard";
import ProjectPageHeader from "./ProjectPageHeader";
import ProjectIntakeCard from "./ProjectIntakeCard";
import ProjectTimelineCard from "./ProjectTimelineCard";
import ProjectCustomerCard from "./ProjectCustomerCard";
import EngineeringFilePanel from "./EngineeringFilePanel";
import ProjectEstimatesPanel from "./ProjectEstimatesPanel";
import ProjectQuotationsCard from "./ProjectQuotationsCard";
import { useSessionUser } from "../../../store/session.store";
import EngineeringDrawingPanel from "./EngineeringDrawingPanel";
import ProjectPurchaseDocuments from "./ProjectPurchaseDocuments";
import BuildingInheritedCard from "./building/BuildingInheritedCard";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { getProjectKind } from "../../../utilities/apartment.utility";
import { hasPermission } from "../../../utilities/permission.utility";
import ProjectPurchaseCreateButton from "./ProjectPurchaseCreateButton";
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
  const canReadEstimates = hasPermission(sessionUser, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const canReadPurchase = hasPermission(sessionUser, PERMISSIONS.PROJECT_BOQ_READ);
  const headerDetails = (
    <ProjectHeaderDetails project={project}>
      <>
        <Box sx={styles.grid({ minColumnWidth: 400, gap: "12px" })}>
          {building ? (
            <BuildingInheritedCard building={project} />
          ) : (
            <ProjectIntakeCard onEdit={null} project={project} />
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
  const canReadFile = canReadTasks && hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const constraints = project.hasGeneralLightingCeilingLowering
    ? `הנמכת תקרה לתאורה כללית: ${project.generalLightingCeilingLoweringHeight ?? "גובה לא צוין"}`
    : undefined;
  const panels = [
    ...(canReadFile
      ? [
          {
            id: "engineering",
            label: "תיק טיפול",
            content: <EngineeringFilePanel canDraw={canDraw} projectId={project.id} />,
          },
        ]
      : []),
    ...(canDraw
      ? [
          {
            id: "drawings",
            label: "תוכניות הנדסה",
            content: <EngineeringDrawingPanel projectId={project.id} constraints={constraints} />,
          },
        ]
      : []),
    ...(canReadTasks
      ? [
          {
            ...PROJECT_TABS.tasks,
            content: <ProjectTasksCard key={project.id} project={project} />,
          },
        ]
      : []),
    ...(canReadDrive
      ? [
          {
            ...PROJECT_TABS.files,
            content: <ProjectDriveCard projectId={project.id} shareWithApartments={building} />,
          },
        ]
      : []),
    ...(building
      ? [
          {
            ...PROJECT_TABS.apartments,
            content: <BuildingApartmentsPanel project={project} />,
          },
        ]
      : []),
    ...(canReadQuotations
      ? [
          {
            ...PROJECT_TABS.quotations,
            action: <ProjectQuotationCreateButton projectId={project.id} />,
            content: <ProjectQuotationsCard projectId={project.id} />,
          },
        ]
      : []),
    ...(canReadEstimates
      ? [
          {
            ...PROJECT_TABS.estimates,
            action: <ProjectEstimateCreateButton projectId={project.id} />,
            content: <ProjectEstimatesPanel projectId={project.id} />,
          },
        ]
      : []),
    ...(canReadPurchase
      ? [
          {
            ...PROJECT_TABS.purchase,
            action: <ProjectPurchaseCreateButton projectId={project.id} />,
            content: <ProjectPurchaseDocuments projectId={project.id} />,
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
      header={<ProjectPageHeader project={project}>{headerDetails}</ProjectPageHeader>}
      defaultTab={
        canReadFile ? "engineering" : canReadTasks ? PROJECT_TABS.tasks.id : PROJECT_TABS.people.id
      }
    />
  );
};
export default ProjectRecordView;
