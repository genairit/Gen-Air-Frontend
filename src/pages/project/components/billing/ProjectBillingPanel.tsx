import type { FC } from "react";
import { Box } from "@mui/material";
import MilestonesCard from "./MilestonesCard";
import ExecutionDueCard from "./ExecutionDueCard";
import ProjectBillsCard from "./ProjectBillsCard";
import { usePageStyles } from "../../../page.style";
import CollectionStateCard from "./CollectionStateCard";
import DeveloperOrdersCard from "./DeveloperOrdersCard";
import BuildingDeveloperDetailsCard from "./BuildingDeveloperDetailsCard";

interface IProjectBillingPanelProps {
  canEdit: boolean;
  projectId: string;
}

const ProjectBillingPanel: FC<IProjectBillingPanelProps> = ({ projectId, canEdit }) => {
  const styles = usePageStyles();

  return (
    <Box component="section" sx={styles.stack({ gap: "16px" })}>
      <DeveloperOrdersCard canEdit={canEdit} projectId={projectId} />
      <BuildingDeveloperDetailsCard canEdit={canEdit} projectId={projectId} />
      {canEdit && <CollectionStateCard projectId={projectId} />}
      <ExecutionDueCard projectId={projectId} />
      <MilestonesCard canEdit={canEdit} projectId={projectId} />
      <ProjectBillsCard canEdit={canEdit} projectId={projectId} />
    </Box>
  );
};

export default ProjectBillingPanel;
