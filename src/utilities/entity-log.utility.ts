import { theme } from "../constants/theme.constants";
import { DATE_FORMAT } from "../constants/date.constants";
import { formatDate, normalizeDate } from "./date.utility";
import type { ITimelineEntry } from "../interfaces/project.interface";
import type { IEntityLogEntry } from "../interfaces/entity-log.interface";

export const toEntityTimeline = (
  entries: IEntityLogEntry[],
  systemName: string,
): ITimelineEntry[] =>
  entries.map((entry, index) => ({
    id: entry.id,
    label: entry.text,
    dotColor: theme.palette.statusGray,
    author: entry.actorName ?? systemName,
    date: formatDate(normalizeDate(entry.createdAt), DATE_FORMAT.FULL_DATE),
    isHighlighted: index === 0,
  }));
