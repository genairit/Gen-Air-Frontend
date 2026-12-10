import { Link } from "react-router-dom";
import { styles } from "./ProjectCards.style";
import { Box, ButtonBase } from "@mui/material";
import { useState, type ReactNode } from "react";
import Card from "../../../components/Card/Card";
import Chip from "../../../components/Chip/Chip";
import Button from "../../../components/Button/Button";
import ProjectCardStageMenu from "./ProjectCardStageMenu";
import { theme } from "../../../constants/theme.constants";
import { useSessionUser } from "../../../store/session.store";
import { BOARD_COPY } from "../../../constants/board.constant";
import NextPage from "../../../components/ScrollingList/NextPage";
import { formatStageLabel } from "../../../utilities/text.utility";
import { PERMISSIONS } from "../../../constants/permission.constant";
import type { IApiProject } from "../../../interfaces/api.interface";
import ProgressBar from "../../../components/ProgressBar/ProgressBar";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import AvatarStack from "../../../components/AvatarStack/AvatarStack";
import { toPaidMeter } from "../../../utilities/project-meter.utility";
import ProjectPhasePill from "../../project/components/ProjectPhasePill";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import ScrollingList from "../../../components/ScrollingList/ScrollingList";
import { useProjectPagesQuery } from "../../../hooks/queries/project.query";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { toProjectSummary } from "../../../utilities/mappers/project.mapper";
import type { IProjectPageQuery } from "../../../interfaces/api-request.interface";
import { buildProjectPath, buildProjectTabPath } from "../../../utilities/route.utility";
import { getProjectKind, formatApartmentCount } from "../../../utilities/apartment.utility";

interface IProjectCardsProps {
  toolbar: ReactNode;
  query: IProjectPageQuery;
}

interface IStageTarget {
  anchor: HTMLElement;
  project: IApiProject;
}
interface IProjectCardProps {
  project: IApiProject;
  canEditPhase?: boolean;
  onStageClick?: (target: IStageTarget) => void;
}
const ProjectCard = ({ project, onStageClick, canEditPhase = false }: IProjectCardProps) => {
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
  const paidMeter = toPaidMeter(project);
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
        {summary.type && <Box component="span">{summary.type}</Box>}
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
      <ProjectPhasePill project={project} canEdit={canEditPhase} />
      {paidMeter ? (
        <ProgressBar
          size="small"
          title={paidMeter.title}
          value={paidMeter.percent}
          caption={paidMeter.caption}
          ariaLabel={paidMeter.title}
        />
      ) : (
        typeof project.collectedPercent === "number" && (
          <ProgressBar
            size="small"
            title="שלבי גבייה שהושגו"
            value={project.collectedPercent}
            caption={`${project.collectedPercent}%`}
            ariaLabel={`נגבה ${project.collectedPercent}%`}
          />
        )
      )}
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

const ProjectCards = ({ query, toolbar }: IProjectCardsProps) => {
  const sessionUser = useSessionUser();
  const canChangeStage = hasPermission(sessionUser, PERMISSIONS.PROJECTS_STATUS_CHANGE);
  const canEditPhase = hasPermission(sessionUser, PERMISSIONS.PROJECTS_UPDATE);
  const [stageTarget, setStageTarget] = useState<IStageTarget | null>(null);
  const openStage = canChangeStage ? setStageTarget : undefined;
  const list = useProjectPagesQuery(query);
  const projects = list.data?.pages.flatMap(page => page.items) ?? [];
  const buildings = projects.filter(project => getProjectKind(project) === "building");
  const others = projects.filter(project => getProjectKind(project) !== "building");
  const groups = [
    { id: "buildings", title: BOARD_COPY.BUILDINGS_GROUP, items: buildings },
    { id: "others", title: BOARD_COPY.OTHER_GROUP, items: others },
  ].filter(group => group.items.length > 0);
  return (
    <Box sx={styles.board} component="section" aria-label={BOARD_COPY.TABLE_TITLE}>
      <Card gap="10px" padding="12px">
        {toolbar}
      </Card>
      <ScrollingList>
        <Box sx={styles.results}>
          {list.isError && !list.isFetchNextPageError && (
            <Box>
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
          {groups.map(group => (
            <Box key={group.id} sx={styles.group} component="section" aria-label={group.title}>
              {groups.length > 1 && (
                <Box component="h2" sx={styles.groupTitle}>
                  {group.title}
                  <Chip label={String(group.items.length)} />
                </Box>
              )}
              <Box sx={styles.grid}>
                {group.items.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onStageClick={openStage}
                    canEditPhase={canEditPhase}
                  />
                ))}
              </Box>
            </Box>
          ))}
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
    </Box>
  );
};
export default ProjectCards;
