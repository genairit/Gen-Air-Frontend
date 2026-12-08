import { theme } from "../constants/theme.constants";
import { DATE_FORMAT } from "../constants/date.constants";
import { formatDate, normalizeDate } from "./date.utility";
import { PROJECT_TIMELINE_COPY } from "../constants/project-page.constant";
import { TASK_STATUS_LABELS, type TaskStatusType } from "../constants/task.constant";
import type { IProjectTimelineEntry, ITimelineEntry } from "../interfaces/project.interface";
import { QUOTATION_STATUS_LABELS, type TQuotationStatus } from "../constants/quotation.constant";

const KIND_COLORS: Record<IProjectTimelineEntry["kind"], string> = {
  stage: theme.palette.statusBlue,
  task: theme.palette.primary,
  quotation: theme.palette.airBlueOutline,
  note: theme.palette.statusGray,
};

const statusLabel = (kind: IProjectTimelineEntry["kind"], status: string | null) => {
  if (!status) return "";
  if (kind === "task") return TASK_STATUS_LABELS[status as TaskStatusType] ?? status;
  if (kind === "quotation") return QUOTATION_STATUS_LABELS[status as TQuotationStatus] ?? status;

  return status;
};

const describe = (entry: IProjectTimelineEntry) => {
  if (entry.kind === "note") return entry.subject;
  const to = statusLabel(entry.kind, entry.toStatus);
  const from = statusLabel(entry.kind, entry.fromStatus);
  const change = from ? `${from} → ${to}` : to;

  return `${PROJECT_TIMELINE_COPY[entry.kind]} ${entry.subject}: ${change}`;
};

/** Task, quotation and note lines for the history tab; stage moves come from the stage-transition list. */
export const toActivityTimelineEntry = (entry: IProjectTimelineEntry): ITimelineEntry => ({
  id: entry.id,
  label: describe(entry),
  dotColor: KIND_COLORS[entry.kind],
  author: entry.actorName ?? PROJECT_TIMELINE_COPY.SYSTEM,
  date: formatDate(normalizeDate(entry.at), DATE_FORMAT.FULL_DATE),
});

export const isActivityEntry = (entry: IProjectTimelineEntry) => entry.kind !== "stage";

/** Merge two lists that each carry a sortable instant, newest first. */
export const mergeNewestFirst = <TItem extends { at: number }>(...lists: TItem[][]): TItem[] =>
  lists.flat().sort((a, b) => b.at - a.at);
