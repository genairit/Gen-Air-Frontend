import type { FC, ReactNode } from "react";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import ProjectMobileRow from "./ProjectMobileRow";
import { Box, useMediaQuery } from "@mui/material";
import { BOARD_COPY } from "../../../constants/board.constant";
import DataTable from "../../../components/DataTable/DataTable";
import NextPage from "../../../components/ScrollingList/NextPage";
import type { IApiProject } from "../../../interfaces/api.interface";
import InlineError from "../../../components/InlineError/InlineError";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { formatVisibleProjects } from "../../../utilities/project.utility";
import ScrollingList from "../../../components/ScrollingList/ScrollingList";
import { useProjectPagesQuery } from "../../../hooks/queries/project.query";
import type { IProjectPageQuery } from "../../../interfaces/api-request.interface";
import { buildProjectColumns, PROJECT_TABLE_MIN_WIDTH } from "../columns/project-columns";

interface IProjectsTableProps {
  total: number;
  toolbar: ReactNode;
  query: IProjectPageQuery;
  onOpenProject: (projectId: string) => void;
}

const getProjectId = (project: IApiProject) => project.id;

const ProjectsTable: FC<IProjectsTableProps> = ({ toolbar, query, total, onOpenProject }) => {
  const styles = usePageStyles();
  const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const projectsQuery = useProjectPagesQuery(query);

  const projects = (projectsQuery.data?.pages ?? []).flatMap(page => page.items);
  const isEmpty = projectsQuery.isSuccess && projects.length === 0;
  const queryError = projectsQuery.error;

  const columns = buildProjectColumns();

  const header = (
    <>
      {toolbar}
      {queryError && <InlineError message={getApiErrorMessage(queryError)} />}
      {projectsQuery.isPending && <LoadingState label={BOARD_COPY.LOADING} />}
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {BOARD_COPY.NO_RESULTS}
        </Box>
      )}
    </>
  );

  const footer = (
    <Box sx={styles.stack({ gap: "8px" })}>
      <Box component="span" sx={styles.caption}>
        {formatVisibleProjects({ visible: projects.length, total })}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Card gap="16px" ariaLabel={BOARD_COPY.TABLE_TITLE} sx={{ maxHeight: "100%", minHeight: 0 }}>
        {header}
        <ScrollingList>
          {projects.map(project => (
            <ProjectMobileRow key={project.id} project={project} onOpen={onOpenProject} />
          ))}
          <NextPage query={projectsQuery} />
        </ScrollingList>
        {footer}
      </Card>
    );
  }

  return (
    <DataTable
      fitViewport
      footer={footer}
      rows={projects}
      toolbar={header}
      columns={columns}
      getRowId={getProjectId}
      ariaLabel={BOARD_COPY.TABLE_TITLE}
      minWidth={PROJECT_TABLE_MIN_WIDTH}
      endAdornment={<NextPage query={projectsQuery} />}
      onRowClick={project => onOpenProject(project.id)}
    />
  );
};

export default ProjectsTable;
