import {
  useProjectTimelineQuery,
  useProjectTransitionsQuery,
} from "../../../hooks/queries/project.query";

import {
  PROJECT_PAGE_COPY,
  PROJECT_PAGE_STATUS_COPY,
} from "../../../constants/project-page.constant";

import {
  isActivityEntry,
  mergeNewestFirst,
  toActivityTimelineEntry,
} from "../../../utilities/project-timeline.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import Dot from "../../../components/Dot/Dot";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import ProjectNoteComposer from "./ProjectNoteComposer";
import { theme } from "../../../constants/theme.constants";
import Timeline from "../../../components/Timeline/Timeline";
import { useSessionUser } from "../../../store/session.store";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { sortByNewest } from "../../../utilities/date.utility";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { formatUpdatesBadge } from "../../../utilities/text.utility";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { toTimelineEntry } from "../../../utilities/mappers/project.mapper";

interface IProjectTimelineCardProps {
  projectId: string;
}

const ProjectTimelineCard: FC<IProjectTimelineCardProps> = ({ projectId }) => {
  const styles = usePageStyles();
  const canAddNote = hasPermission(useSessionUser(), PERMISSIONS.PROJECTS_UPDATE);
  const transitionsQuery = useProjectTransitionsQuery(projectId);
  const timelineQuery = useProjectTimelineQuery(projectId);
  const stageItems = sortByNewest(transitionsQuery.data ?? []).map((transition, index) => ({
    at: new Date(transition.createdAt).getTime(),
    entry: toTimelineEntry(transition, index),
  }));
  const activityItems = (timelineQuery.data ?? []).filter(isActivityEntry).map(item => ({
    at: new Date(item.at).getTime(),
    entry: toActivityTimelineEntry(item),
  }));
  const entries = mergeNewestFirst(stageItems, activityItems).map(({ entry }, index) => ({
    ...entry,
    isHighlighted: index === 0,
  }));
  const isLoaded = transitionsQuery.isSuccess && timelineQuery.isSuccess;
  const queryError = transitionsQuery.error ?? timelineQuery.error;
  const isEmpty = isLoaded && entries.length === 0;

  return (
    <Card gap="20px">
      <CardHeader
        icon={ICON_NAMES.PROGRESS}
        title={PROJECT_PAGE_COPY.TIMELINE_TITLE}
        badge={formatUpdatesBadge(entries.length)}
        action={
          <Box component="span" sx={styles.statusCaption}>
            <Dot color={theme.palette.statusBlue} />
            {PROJECT_PAGE_COPY.TIMELINE_STATUS}
          </Box>
        }
      />
      {canAddNote && <ProjectNoteComposer projectId={projectId} />}
      {(transitionsQuery.isPending || timelineQuery.isPending) && <LoadingState />}
      {queryError && <InlineError message={getApiErrorMessage(queryError)} />}
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_PAGE_STATUS_COPY.NO_TRANSITIONS}
        </Box>
      )}
      <Timeline entries={entries} />
    </Card>
  );
};

export default ProjectTimelineCard;
