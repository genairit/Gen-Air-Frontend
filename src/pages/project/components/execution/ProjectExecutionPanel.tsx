import type { FC } from "react";
import { Box } from "@mui/material";
import ExecutionMatrix from "./ExecutionMatrix";
import ExecutionTeamCard from "./ExecutionTeamCard";
import ExecutionTermsCard from "./ExecutionTermsCard";
import InlineError from "../../../../components/InlineError/InlineError";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { EXECUTION_COPY } from "../../../../constants/project-execution.constant";
import { useProjectExecutionQuery } from "../../../../hooks/queries/project-execution.query";

interface IProjectExecutionPanelProps {
  projectId: string;
}

/** Execution tab of a building: the team allowed to tick, and one row of work items per apartment. */
const ProjectExecutionPanel: FC<IProjectExecutionPanelProps> = ({ projectId }) => {
  const query = useProjectExecutionQuery(projectId);

  if (query.isPending) return <LoadingState />;
  if (query.isError) return <InlineError message={EXECUTION_COPY.LOAD_ERROR} />;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <ExecutionTeamCard projectId={projectId} execution={query.data} />
      <ExecutionTermsCard projectId={projectId} execution={query.data} />
      <ExecutionMatrix projectId={projectId} execution={query.data} />
    </Box>
  );
};

export default ProjectExecutionPanel;
