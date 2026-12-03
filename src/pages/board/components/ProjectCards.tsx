import { styles } from "./ProjectCards.style";
import { Box, ButtonBase } from "@mui/material";
import { useState, type ReactNode } from "react";
import Card from "../../../components/Card/Card";
import Chip from "../../../components/Chip/Chip";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../../components/Button/Button";
import ProjectCardStageMenu from "./ProjectCardStageMenu";
import { theme } from "../../../constants/theme.constants";
import { useSessionUser } from "../../../store/session.store";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { BOARD_COPY } from "../../../constants/board.constant";
import { ROUTE_PATHS } from "../../../constants/routes.constant";
import NextPage from "../../../components/ScrollingList/NextPage";
import { formatStageLabel } from "../../../utilities/text.utility";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import AvatarStack from "../../../components/AvatarStack/AvatarStack";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { formatVisibleProjects } from "../../../utilities/project.utility";
import ScrollingList from "../../../components/ScrollingList/ScrollingList";
import { useProjectPagesQuery } from "../../../hooks/queries/project.query";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { toProjectSummary } from "../../../utilities/mappers/project.mapper";
import type { IProjectPageQuery } from "../../../interfaces/api-request.interface";
import { buildProjectPath, buildProjectTabPath } from "../../../utilities/route.utility";
import { getProjectKind, formatApartmentCount } from "../../../utilities/apartment.utility";

interface IProjectCardsProps {
  toolbar: ReactNode;
  total: number | null;
  showBuildings: boolean;
  query: IProjectPageQuery;
  buildingTypeId: string | null;
}

interface IStageTarget {
  anchor: HTMLElement;
  project: IApiProject;
}
interface IProjectCardProps {
  project: IApiProject;
  onStageClick?: (target: IStageTarget) => void;
}
const ProjectCard = ({ project, onStageClick }: IProjectCardProps) => {
  const building = getProjectKind(project) === "building";
  const summary = toProjectSummary(project);
  const customer = project.linkedCustomerName || project.customer?.name || project.customerName;
  const address = project.address || project.customerAddress;
  const city = project.addressCity || project.customerCity;
  const displayAddress =
    city && !address?.includes(city) ? [address, city].filter(Boolean).join(", ") : address;
  const path = building
    ? buildProjectTabPath(project.id, PROJECT_TABS.apartments.id)
    : buildProjectPath(project.id);
  const stageChip = project.stage && (
    <Chip
      label={formatStageLabel(project.stage.name)}
      dotColor={project.stage.color ?? theme.palette.statusGray}
    />
  );
  return (
    <Card gap="8px" sx={styles.card}>
      <Box sx={styles.meta}>
        <Box component="bdi" sx={styles.code}>
          {project.code}
        </Box>
        {summary.type && !building && <Box component="span">{summary.type}</Box>}
        {building && typeof project.apartmentCount === "number" && (
          <Box component="span">{formatApartmentCount(project.apartmentCount)}</Box>
        )}
      </Box>
      <Box component="h3" sx={styles.title}>
        <Box to={path} component={Link} sx={styles.link} aria-label={project.name}>
          {project.name}
        </Box>
      </Box>
      {customer && <Box sx={styles.customer}>{customer}</Box>}
      {displayAddress && <Box sx={styles.address}>{displayAddress}</Box>}
      <Box sx={styles.footer}>
        {onStageClick && stageChip ? (
          <ButtonBase
            aria-haspopup="menu"
            sx={styles.stageButton}
            onClick={event => onStageClick({ project, anchor: event.currentTarget })}
            aria-label={`שינוי שלב עבור ${project.name}: ${formatStageLabel(project.stage?.name ?? "")}`}
          >
            {stageChip}
          </ButtonBase>
        ) : (
          stageChip
        )}
        {summary.teamInitials.length > 0 && <AvatarStack initialsList={summary.teamInitials} />}
        <Box component="time" sx={styles.updated} dateTime={project.updatedAt}>
          {summary.updatedLabel}
        </Box>
      </Box>
    </Card>
  );
};

const ProjectCards = ({
  query,
  toolbar,
  total,
  buildingTypeId,
  showBuildings,
}: IProjectCardsProps) => {
  const navigate = useNavigate();
  const canChangeStage = hasPermission(useSessionUser(), PERMISSIONS.PROJECTS_STATUS_CHANGE);
  const [stageTarget, setStageTarget] = useState<IStageTarget | null>(null);
  const openStage = canChangeStage ? setStageTarget : undefined;
  const list = useProjectPagesQuery(query);
  const projects = list.data?.pages.flatMap(page => page.items) ?? [];
  const buildings = projects.filter(project => getProjectKind(project) === "building");
  const others = projects.filter(project => getProjectKind(project) !== "building");
  const showBuildingSection = showBuildings && (buildings.length > 0 || buildingTypeId !== null);
  return (
    <Box sx={styles.board} component="section" aria-label={BOARD_COPY.TABLE_TITLE}>
      <Card gap="10px" padding="12px">
        {toolbar}
      </Card>
      <ScrollingList>
        <Box sx={styles.groups}>
          {list.isError && !list.isFetchNextPageError && (
            <Box role="alert">
              <InlineError message={getApiErrorMessage(list.error)} />
              <Button
                text="נסו שוב"
                size="compact"
                variant="neutral"
                onClick={() => void list.refetch()}
              />
            </Box>
          )}
          {list.isPending && <LoadingState label={BOARD_COPY.LOADING} />}
          {showBuildingSection && (
            <Box component="section" sx={styles.section} aria-labelledby="board-buildings">
              <Box sx={styles.sectionHeader}>
                <Box component="h2" id="board-buildings" sx={styles.sectionTitle}>
                  פרויקטי בנייה רוויה
                </Box>
                {buildingTypeId && (
                  <Button
                    size="compact"
                    variant="secondary"
                    icon={ICON_NAMES.ADD}
                    text="פרויקט בנייה רוויה"
                    onClick={() =>
                      navigate(ROUTE_PATHS.NEW_PROJECT, {
                        state: { initialProjectTypeId: buildingTypeId },
                      })
                    }
                  />
                )}
              </Box>
              {buildings.length > 0 && (
                <Box sx={styles.grid}>
                  {buildings.map(project => (
                    <ProjectCard key={project.id} project={project} onStageClick={openStage} />
                  ))}
                </Box>
              )}
              {list.isSuccess &&
                !list.hasNextPage &&
                buildings.length === 0 &&
                others.length > 0 && (
                  <Box sx={styles.address}>אין פרויקטי בנייה רוויה בתוצאות.</Box>
                )}
            </Box>
          )}
          {others.length > 0 && (
            <Box component="section" sx={styles.section} aria-labelledby="board-projects">
              <Box component="h2" id="board-projects" sx={styles.sectionTitle}>
                פרויקטים
              </Box>
              <Box sx={styles.grid}>
                {others.map(project => (
                  <ProjectCard key={project.id} project={project} onStageClick={openStage} />
                ))}
              </Box>
            </Box>
          )}
          {list.isSuccess && !projects.length && (
            <Box role="status" sx={styles.address}>
              {BOARD_COPY.NO_RESULTS}
            </Box>
          )}
          <NextPage query={list} />
        </Box>
      </ScrollingList>
      {stageTarget && canChangeStage && (
        <ProjectCardStageMenu {...stageTarget} onClose={() => setStageTarget(null)} />
      )}
      {total !== null && list.isSuccess && (
        <Box sx={styles.address}>{formatVisibleProjects({ visible: projects.length, total })}</Box>
      )}
    </Box>
  );
};
export default ProjectCards;
