import type { FC } from "react";
import { Box } from "@mui/material";
import ParentNotesCard from "./ParentNotesCard";
import { usePageStyles } from "../../page.style";
import ApartmentNotesCard from "./ApartmentNotesCard";
import ApartmentHeaderCard from "./ApartmentHeaderCard";
import ApartmentContactCard from "./ApartmentContactCard";
import ApartmentLightingCard from "./ApartmentLightingCard";
import ApartmentInheritedCard from "./ApartmentInheritedCard";
import { useSessionUser } from "../../../store/session.store";
import ApartmentCommercialCard from "./ApartmentCommercialCard";
import ApartmentEndCustomerCard from "./ApartmentEndCustomerCard";
import SharedProjectDocumentCard from "./SharedProjectDocumentCard";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import ProjectDriveCard from "../../project/components/ProjectDriveCard";
import ProjectTasksCard from "../../project/components/ProjectTasksCard";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import ProjectTimelineCard from "../../project/components/ProjectTimelineCard";
import EngineeringFilePanel from "../../project/components/EngineeringFilePanel";
import ProjectContacts from "../../../components/ProjectContacts/ProjectContacts";
import ProjectEstimatesPanel from "../../project/components/ProjectEstimatesPanel";
import ProjectQuotationsCard from "../../project/components/ProjectQuotationsCard";
import ProjectWorkspace from "../../../components/ProjectWorkspace/ProjectWorkspace";
import EngineeringDrawingPanel from "../../project/components/EngineeringDrawingPanel";
import type { IApiProject, IApiProjectStage } from "../../../interfaces/api.interface";
import ProjectPurchaseDocuments from "../../project/components/ProjectPurchaseDocuments";
import ProjectPeoplePanel from "../../../components/ProjectPeoplePanel/ProjectPeoplePanel";
import ProjectPurchaseCreateButton from "../../project/components/ProjectPurchaseCreateButton";
import ProjectEstimateCreateButton from "../../project/components/ProjectEstimateCreateButton";
import ProjectHeaderDetails from "../../../components/ProjectHeaderDetails/ProjectHeaderDetails";
import ProjectQuotationCreateButton from "../../project/components/ProjectQuotationCreateButton";
import CustomerContactSummary from "../../../components/CustomerContacts/CustomerContactSummary";

interface IApartmentViewProps {
  building: IApiProject;
  apartment: IApiProject;
  stages: IApiProjectStage[];
}

const ApartmentView: FC<IApartmentViewProps> = ({ stages, building, apartment }) => {
  const styles = usePageStyles();
  const sessionUser = useSessionUser();
  const canReadDrive = hasPermission(sessionUser, PERMISSIONS.DRIVE_READ);
  const canReadTasks = hasPermission(sessionUser, PERMISSIONS.TASKS_READ);
  const canEdit = hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE);
  const canReadQuotations = hasPermission(sessionUser, PERMISSIONS.QUOTATIONS_READ);

  const canReadEstimates = hasPermission(sessionUser, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const canReadPurchase = hasPermission(sessionUser, PERMISSIONS.PROJECT_BOQ_READ);
  const headerDetails = (
    <ProjectHeaderDetails project={apartment}>
      <Box sx={styles.grid({ minColumnWidth: 380, gap: "12px" })}>
        <ApartmentEndCustomerCard building={building} apartment={apartment} />
        <ApartmentInheritedCard apartment={apartment} />
        <ApartmentCommercialCard apartment={apartment} />
        <ApartmentLightingCard canEdit={canEdit} apartment={apartment} />
        <ParentNotesCard apartment={apartment} />
        <ApartmentNotesCard canEdit={canEdit} apartment={apartment} />
      </Box>
    </ProjectHeaderDetails>
  );
  const canDraw =
    canReadDrive &&
    hasPermission(sessionUser, PERMISSIONS.EXECUTION_PLANS_READ) &&
    hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const canReadFile = canReadTasks && hasPermission(sessionUser, PERMISSIONS.PROJECTS_READ);
  const constraints = apartment.hasGeneralLightingCeilingLowering
    ? `הנמכת תקרה לתאורה כללית: ${apartment.generalLightingCeilingLoweringHeight ?? "גובה לא צוין"}`
    : undefined;
  const panels = [
    ...(canReadFile
      ? [
          {
            id: "engineering",
            label: "תיק טיפול",
            content: <EngineeringFilePanel canDraw={canDraw} projectId={apartment.id} />,
          },
        ]
      : []),
    ...(canDraw
      ? [
          {
            id: "drawings",
            label: "תוכניות הנדסה",
            content: <EngineeringDrawingPanel projectId={apartment.id} constraints={constraints} />,
          },
        ]
      : []),
    ...(canReadTasks
      ? [
          {
            ...PROJECT_TABS.tasks,
            content: <ProjectTasksCard key={apartment.id} project={apartment} />,
          },
        ]
      : []),
    ...(canReadDrive
      ? [
          {
            ...PROJECT_TABS.files,
            content: (
              <>
                <ProjectDriveCard projectId={apartment.id} />
                <SharedProjectDocumentCard apartmentId={apartment.id} />
              </>
            ),
          },
        ]
      : []),
    ...(canReadQuotations
      ? [
          {
            ...PROJECT_TABS.quotations,
            action: <ProjectQuotationCreateButton projectId={apartment.id} />,
            content: <ProjectQuotationsCard projectId={apartment.id} />,
          },
        ]
      : []),
    ...(canReadEstimates
      ? [
          {
            ...PROJECT_TABS.estimates,
            action: <ProjectEstimateCreateButton projectId={apartment.id} />,
            content: <ProjectEstimatesPanel projectId={apartment.id} />,
          },
        ]
      : []),
    ...(canReadPurchase
      ? [
          {
            ...PROJECT_TABS.purchase,
            action: <ProjectPurchaseCreateButton projectId={apartment.id} />,
            content: <ProjectPurchaseDocuments projectId={apartment.id} />,
          },
        ]
      : []),
    {
      ...PROJECT_TABS.people,
      content: (
        <ProjectPeoplePanel
          team={<ApartmentContactCard canEdit={canEdit} apartment={apartment} />}
          contacts={
            <>
              {apartment.customer && hasPermission(sessionUser, PERMISSIONS.CUSTOMERS_READ) && (
                <CustomerContactSummary
                  contacts={
                    apartment.customer.primaryContact ? [apartment.customer.primaryContact] : []
                  }
                />
              )}
              <ProjectContacts canEdit={canEdit} projectId={apartment.id} />
            </>
          }
        />
      ),
    },
    { ...PROJECT_TABS.history, content: <ProjectTimelineCard projectId={apartment.id} /> },
  ];

  return (
    <ProjectWorkspace
      panels={panels}
      defaultTab={
        canReadFile ? "engineering" : canReadTasks ? PROJECT_TABS.tasks.id : PROJECT_TABS.people.id
      }
      header={
        <ApartmentHeaderCard stages={stages} building={building} apartment={apartment}>
          {headerDetails}
        </ApartmentHeaderCard>
      }
    />
  );
};

export default ApartmentView;
