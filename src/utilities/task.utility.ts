import {
  buildTaskPath,
  buildProjectPath,
  buildCustomerPath,
  buildQuotationPath,
  buildApartmentPath,
} from "./route.utility";

import {
  NEW_TASK_COPY,
  TASK_STATUSES,
  TASK_PAGE_COPY,
  EMPTY_TASK_FORM,
  TASK_FILTER_IDS,
  TASKS_PAGE_COPY,
  TASK_LINK_KINDS,
  POOL_ASSIGNEE_ID,
  TASK_STATUS_TABS,
  TASK_HISTORY_COPY,
  URGENCY_CONFIRM_COPY,
  type TaskLinkKindType,
  TASK_LINK_KIND_LABELS,
  TASK_QUEUE_FILTER_LABELS,
  TASK_HISTORY_PREVIEW_COUNT,
} from "../constants/task.constant";

import type {
  IApiTask,
  ITaskQuery,
  ITaskCounts,
  ITaskSummary,
  ITaskTableQuery,
  TTaskFormErrors,
  ITaskFormValues,
  ITaskLinkReader,
  ICreateTaskPayload,
  IApiTaskTransition,
  TTaskFormErrorEntry,
  IUrgencyConfirmation,
  IProjectCustomerSource,
} from "../interfaces/task.interface";

import {
  PROJECT_TABS,
  PROJECT_TAB_PARAM,
  PROJECT_REVIEW_QUERY,
} from "../constants/project-workspace.constant";

import moment from "moment";
import { formatDate } from "./date.utility";
import { getInitials } from "./text.utility";
import { isTaskStatus } from "./guards/task.guard";
import { getFullName } from "./mappers/user.mapper";
import { hasEngineeringRole } from "./user-role.utility";
import { DATE_FORMAT } from "../constants/date.constants";
import { TASK_TYPES } from "../constants/task-type.constant";
import type { ITabItem } from "../interfaces/tab-item.interface";
import { TASK_SORTS, TASK_SORT_NOTES } from "../constants/task-sort.constant";
import { USER_ROLES, USER_ROLE_LABELS } from "../constants/user-role.constant";
import type { IApiUser, IApiProject, IApiCustomerReference } from "../interfaces/api.interface";

const toDueDate = (task: IApiTask) => (task.dueDate ? new Date(task.dueDate) : null);

export const isTaskOverdue = (task: IApiTask) => {
  const dueDate = toDueDate(task);

  if (!dueDate) {
    return false;
  }

  return moment(dueDate).isBefore(moment(), "day");
};

const formatDueDay = (task: IApiTask) => formatDate(toDueDate(task), DATE_FORMAT.DATE_DOTS_NO_YEAR);

export const formatTaskDueShort = (task: IApiTask) => {
  if (!task.dueDate) {
    return TASKS_PAGE_COPY.NO_DUE;
  }

  if (isTaskOverdue(task)) {
    return `${TASKS_PAGE_COPY.OVERDUE} · ${formatDueDay(task)}`;
  }

  return formatDueDay(task);
};

export const formatTaskDueLabel = (task: IApiTask) => {
  if (!task.dueDate) {
    return TASKS_PAGE_COPY.NO_DUE;
  }

  if (isTaskOverdue(task)) {
    return `${TASKS_PAGE_COPY.OVERDUE} · ${formatDueDay(task)}`;
  }

  return `${TASKS_PAGE_COPY.DUE_PREFIX} ${formatDueDay(task)}`;
};

export const formatTaskDueFull = (task: IApiTask) => {
  if (!task.dueDate) {
    return TASKS_PAGE_COPY.NO_DUE;
  }

  const fullDate = formatDate(toDueDate(task), DATE_FORMAT.DATE_DOTS);

  if (isTaskOverdue(task)) {
    return `${fullDate} · ${TASKS_PAGE_COPY.OVERDUE}`;
  }

  return fullDate;
};

export const toDateInputValue = (date: string | null) =>
  date ? formatDate(new Date(date), DATE_FORMAT.DATE_INPUT) : "";

export const getTodayInputValue = () => formatDate(new Date(), DATE_FORMAT.DATE_INPUT);

/** Follow-up date for a task waiting on someone: keep a future one, else three days from now. */
export const getFollowUpInputValue = (current: string | null) => {
  const existing = toDateInputValue(current);
  if (existing && existing >= getTodayInputValue()) return existing;
  return formatDate(new Date(Date.now() + 3 * 86400000), DATE_FORMAT.DATE_INPUT);
};

export const formatAssigneeLabel = (task: IApiTask) => {
  if (!task.assignee) {
    return TASKS_PAGE_COPY.POOL;
  }

  return getFullName(task.assignee);
};

export const getAssigneeInitials = (task: IApiTask) => {
  if (!task.assignee) {
    return "—";
  }

  return getInitials(getFullName(task.assignee));
};

export const getTaskLinkKind = (task: IApiTask): TaskLinkKindType => {
  if (task.projectId) {
    return TASK_LINK_KINDS.PROJECT;
  }

  return TASK_LINK_KINDS.CUSTOMER;
};

export const getProjectCustomer = (project?: IProjectCustomerSource | null) =>
  project?.customer ?? project?.parentProject?.customer ?? null;

export const getTaskCustomer = (task: IApiTask): IApiCustomerReference | null =>
  getProjectCustomer(task.project) ?? task.customer ?? null;

const TASK_LINK_READERS: Record<TaskLinkKindType, ITaskLinkReader> = {
  project: {
    getId: task => task.projectId,
    buildPath: buildProjectPath,
    getContextCustomer: getTaskCustomer,
    getName: task => task.project?.name ?? task.projectId ?? "",
  },
  customer: {
    getId: task => task.customerId,
    buildPath: buildCustomerPath,
    getContextCustomer: () => null,
    getName: task => task.customer?.name ?? task.customerId ?? "",
  },
};

const getTaskLinkReader = (task: IApiTask) => TASK_LINK_READERS[getTaskLinkKind(task)];

export const getTaskLinkName = (task: IApiTask) =>
  [task.project?.parentProject?.name, getTaskLinkReader(task).getName(task)]
    .filter(Boolean)
    .join(" · ");

export const getTaskProjectCustomer = (task: IApiTask) =>
  getTaskLinkReader(task).getContextCustomer(task);

export const formatTaskLinkContext = (task: IApiTask) => {
  const projectCustomer = getTaskProjectCustomer(task);

  if (!projectCustomer) {
    return "";
  }

  return `· ${projectCustomer.name}`;
};

export const formatTaskLinkedToLabel = (task: IApiTask) =>
  `${TASK_PAGE_COPY.LINKED_TO}${TASK_LINK_KIND_LABELS[getTaskLinkKind(task)]}`;

export const buildTaskLinkPath = (task: IApiTask) => {
  const reader = getTaskLinkReader(task);
  const linkedId = reader.getId(task);

  if (!linkedId) {
    return null;
  }

  if (task.projectId && task.project?.parentProject?.id)
    return buildApartmentPath(task.project.parentProject.id, task.projectId);
  return reader.buildPath(linkedId);
};

export const buildQueueRowPath = (task: IApiTask, access: { file: boolean; drawings: boolean }) => {
  if (task.queueQuotation) return buildQuotationPath(task.queueQuotation.id);
  const path = buildTaskLinkPath(task);
  if (!path || !task.projectId || task.status === TASK_STATUSES.WAITING_FOR_RESPONSE)
    return buildTaskPath(task.id);
  if (access.drawings && task.taskType === TASK_TYPES.PLANNING)
    return `${path}?${new URLSearchParams(PROJECT_REVIEW_QUERY)}`;
  if (access.file && task.isCaseGeneral)
    return `${path}?${new URLSearchParams({ [PROJECT_TAB_PARAM]: PROJECT_TABS.overview.id })}`;
  return buildTaskPath(task.id);
};

const formatPersonName = (user?: IApiUser | null) => (user ? getFullName(user) : "—");

const formatTimestamp = (value: string | null) =>
  formatDate(value ? new Date(value) : null, DATE_FORMAT.FULL_DATE);

export const formatTaskFollowUp = (task: IApiTask) => {
  const source = task.queueQuotation ?? task;
  const isApproval = source.status === TASK_STATUSES.SENT_FOR_APPROVAL;
  if (source.status !== TASK_STATUSES.WAITING_FOR_RESPONSE && !isApproval) return "";
  const date = toDateInputValue(source.followUpAt ?? null);
  const who = isApproval
    ? `נשלח לאישור ${source.waitingFor ?? ""}`.trim()
    : `ממתין לתשובת ${source.waitingFor}`;
  return [source.waitingFor && who, date && `מעקב ${date}`].filter(Boolean).join(" · ");
};

export const formatTaskCreatedCaption = (task: IApiTask) =>
  `נוצרה ע״י ${formatPersonName(task.createdBy)} · ${formatTimestamp(task.createdAt)}`;

export const formatUrgencyText = (task: IApiTask) => {
  if (!task.isUrgent) {
    return TASK_PAGE_COPY.REGULAR_TEXT;
  }

  return `סומנה ע״י ${formatPersonName(task.urgencyMarkedBy)} · ${formatTimestamp(task.urgencyMarkedAt)}`;
};

export const canClaimTask = (task: IApiTask, canClaim: boolean) => !task.assigneeId && canClaim;

export const toTaskTabs = (counts: ITaskCounts | null): ITabItem[] => [
  { id: TASK_FILTER_IDS.ALL, label: "בטיפולי", count: counts?.total ?? 0 },
  { id: TASK_FILTER_IDS.URGENT, label: TASKS_PAGE_COPY.URGENT, count: counts?.urgent ?? 0 },
  ...TASK_STATUS_TABS.map(tab => ({
    ...tab,
    label: TASK_QUEUE_FILTER_LABELS[tab.id] ?? tab.label,
    count: counts?.byStatus[tab.id] ?? 0,
  })),
];

export const toTaskQuery = (filterId: string, search: string): ITaskQuery => ({
  search,
  isUrgent: filterId === TASK_FILTER_IDS.URGENT ? true : null,
  status: isTaskStatus(filterId) ? filterId : null,
});

export const toSortedTaskQuery = ({
  filterId,
  search,
  sort,
  taskType = null,
}: ITaskTableQuery): ITaskQuery => ({
  ...toTaskQuery(filterId, search.trim()),
  ...(taskType ? { taskType } : {}),
  sort,
});

export const getTaskId = (task: IApiTask): string => task.id;

export const formatTaskSummary = ({
  visible,
  total,
  sort = TASK_SORTS.DEFAULT,
}: ITaskSummary): string => `מציג ${visible} מתוך ${total} משימות · ${TASK_SORT_NOTES[sort]}`;

export const formatProjectTasksSubtitle = (count: number) => `${count} משימות`;

export const toAssigneeOptions = (users: IApiUser[]) => {
  const nameCounts = new Map<string, number>();
  for (const user of users) {
    const name = getFullName(user);
    nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1);
  }

  return [
    { id: POOL_ASSIGNEE_ID, label: NEW_TASK_COPY.POOL_OPTION },
    ...users.map(user => {
      const label = getFullName(user);
      const needsIdentifier = (nameCounts.get(label) ?? 0) > 1;
      return { id: user.id, label, ...(needsIdentifier && { subtitle: user.employeeNumber }) };
    }),
  ];
};

export const toProjectTaskAssigneeOptions = (
  users: IApiUser[],
  project: IApiProject | null | undefined,
  currentAssignee?: IApiUser | null,
) => {
  const apartmentEngineer = project?.parentProjectId
    ? project.members?.find(member => member.role === USER_ROLES.ENGINEER)
    : null;
  const canAssignEngineer = (user: IApiUser) => !user.deletedAt && hasEngineeringRole(user);
  const allUsers = users.filter(canAssignEngineer);
  for (const extra of [apartmentEngineer?.user, currentAssignee]) {
    if (extra && canAssignEngineer(extra) && !allUsers.some(user => user.id === extra.id)) {
      allUsers.push(extra);
    }
  }
  const options = toAssigneeOptions(allUsers);
  const recommendedId =
    apartmentEngineer && options.some(option => option.id === apartmentEngineer.userId)
      ? apartmentEngineer.userId
      : null;
  if (!recommendedId) return options;
  const recommended = options.find(option => option.id === recommendedId);
  const current =
    currentAssignee && currentAssignee.id !== recommendedId
      ? options.find(option => option.id === currentAssignee.id)
      : null;
  return [
    ...(recommended
      ? [{ ...recommended, label: `${recommended.label} · ${NEW_TASK_COPY.APARTMENT_ENGINEER}` }]
      : []),
    { id: POOL_ASSIGNEE_ID, label: NEW_TASK_COPY.POOL_OPTION },
    ...(current
      ? [{ ...current, label: `${current.label} · ${NEW_TASK_COPY.OTHER_APARTMENT_ENGINEER}` }]
      : []),
    ...options.filter(
      option =>
        option.id !== recommendedId && option.id !== POOL_ASSIGNEE_ID && option.id !== current?.id,
    ),
  ];
};

export const findTaskAssignee = (
  users: IApiUser[],
  project: IApiProject | null | undefined,
  userId: string | null,
): IApiUser | null => {
  if (!userId || userId === POOL_ASSIGNEE_ID) return null;
  return (
    users.find(user => user.id === userId) ??
    project?.members?.find(member => member.userId === userId)?.user ??
    null
  );
};

export const toAssigneeId = (optionId: string | null) => {
  if (optionId === POOL_ASSIGNEE_ID) {
    return null;
  }

  return optionId;
};

export const toAssigneeOptionId = (assigneeId: string | null) => assigneeId ?? POOL_ASSIGNEE_ID;

export const getTaskDueDateError = (dueDate: string) => {
  if (!dueDate) {
    return null;
  }

  const date = moment(dueDate, DATE_FORMAT.DATE_INPUT, true);
  if (!date.isValid()) {
    return NEW_TASK_COPY.INVALID_DUE;
  }

  if (date.isBefore(moment(), "day")) {
    return NEW_TASK_COPY.PAST_DUE;
  }

  return null;
};

/** A task that starts out waiting needs to say who it waits for. */
export const isWaitingChoiceIncomplete = (values: ITaskFormValues): boolean =>
  Boolean(values.waitingStatus) && !(values.waitingFor ?? "").trim();

export const getTaskFormErrors = (values: ITaskFormValues): TTaskFormErrors => {
  const errors: TTaskFormErrorEntry[] = [
    ["projectId", values.projectId ? null : NEW_TASK_COPY.MISSING_PROJECT],
    ["assigneeOptionId", values.assigneeOptionId ? null : NEW_TASK_COPY.REQUIRED],
    ["title", values.title.trim() ? null : NEW_TASK_COPY.REQUIRED],
    ["dueDate", getTaskDueDateError(values.dueDate)],
    ["description", values.description.trim() ? null : NEW_TASK_COPY.REQUIRED],
  ];

  return Object.fromEntries(errors.filter(([, message]) => message !== null));
};

export const toCreateTaskPayload = (values: ITaskFormValues): ICreateTaskPayload | null => {
  if (!values.projectId) {
    return null;
  }

  return {
    taskType: values.taskType,
    projectId: values.projectId,
    dueDate: values.dueDate || null,
    title: values.title.trim(),
    assigneeId: toAssigneeId(values.assigneeOptionId),
    description: values.description.trim(),
    ...(values.waitingStatus && {
      status: values.waitingStatus,
      waitingFor: (values.waitingFor ?? "").trim(),
    }),
  };
};

export const formatUrgencyRecipient = (assignee?: IApiUser | null) => {
  if (!assignee) {
    return URGENCY_CONFIRM_COPY.ENGINEERING_TEAM;
  }

  return getFullName(assignee);
};

export const getUrgencyConfirmationBody = (confirmation: IUrgencyConfirmation) => {
  if (confirmation.kind === "clear") {
    return URGENCY_CONFIRM_COPY.CLEAR_BODY;
  }

  if (confirmation.isBeforeSave) {
    return `המשימה תסומן כדחופה ותישלח התראת Push מיידית אל ${confirmation.recipient} ברגע שתשמור אותה. את ההתראה אי אפשר לבטל אחרי שנשלחה.`;
  }

  return `המשימה תסומן כדחופה לכולם ותישלח התראת Push מיידית אל ${confirmation.recipient}. את ההתראה אי אפשר לבטל אחרי שנשלחה.`;
};

export const formatUrgencyPreviewTitle = (taskTitle: string) =>
  `${URGENCY_CONFIRM_COPY.PREVIEW_TITLE_PREFIX} ${taskTitle.trim() || URGENCY_CONFIRM_COPY.NEW_TASK}`;

export const formatUrgencyPreviewSender = (recipient: string) =>
  `${URGENCY_CONFIRM_COPY.PREVIEW_PREFIX} ${recipient}`;

export const countTaskFormErrors = (values: ITaskFormValues) =>
  Object.keys(getTaskFormErrors(values)).length;

export const getAssigneeHint = (assigneeOptionId: string | null) => {
  if (assigneeOptionId === POOL_ASSIGNEE_ID) {
    return NEW_TASK_COPY.POOL_HINT;
  }

  return null;
};

export const formatUrgentSaveLead = (recipient: string) =>
  `בשמירה תישלח התראת Push אל ${recipient}`;

export const toInitialTaskFormValues = (project: IApiProject | null): ITaskFormValues => {
  if (!project) {
    return EMPTY_TASK_FORM;
  }

  return { ...EMPTY_TASK_FORM, projectId: project.id };
};

export const formatHistoryCount = (count: number) => {
  if (count === 1) {
    return "1 עדכון";
  }

  return `${count} עדכונים`;
};

export const getHistoryToggleCopy = ({
  isExpanded,
  total,
}: {
  isExpanded: boolean;
  total: number;
}) => {
  if (isExpanded) {
    return { caption: "", label: TASK_HISTORY_COPY.SHOW_LESS };
  }

  return {
    label: `הצג הכל (${total})`,
    caption: `עוד ${total - TASK_HISTORY_PREVIEW_COUNT} עדכונים ישנים יותר`,
  };
};

export const isHistoryPartial = (transitions: IApiTaskTransition[]) =>
  transitions.length > 0 && !transitions.some(transition => transition.fromStatus === null);

export const formatTransitionTime = (transition: IApiTaskTransition) =>
  formatTimestamp(transition.createdAt);

export const formatTransitionAuthor = (transition: IApiTaskTransition): string => {
  const authorName = formatPersonName(transition.changedBy);

  if (!transition.changedBy || transition.changedByRole === null) {
    return authorName;
  }

  return `${authorName} (${USER_ROLE_LABELS[transition.changedByRole]})`;
};

export const getVisibleHistory = (transitions: IApiTaskTransition[], isExpanded: boolean) => {
  if (isExpanded) {
    return transitions;
  }

  return transitions.slice(0, TASK_HISTORY_PREVIEW_COUNT);
};

export const getTaskEditButtonId = (taskId: string): string => `edit-task-${taskId}`;
