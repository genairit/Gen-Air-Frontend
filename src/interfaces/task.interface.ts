import type { QueryKey } from "@tanstack/react-query";
import type { TaskStatusType } from "../constants/task.constant";
import type { UserRoleType } from "../constants/user-role.constant";
import type { TaskSortType } from "../constants/task-sort.constant";
import type { TaskType, ProtectedTaskType } from "../constants/task-type.constant";
import type { ICaseItem } from "./engineering-file.interface";
import type { IApiUser, IApiProjectReference, IApiCustomerReference } from "./api.interface";

export interface IProjectParentCustomerSource {
  customer?: IApiCustomerReference | null;
}

export interface IProjectCustomerSource extends IProjectParentCustomerSource {
  parentProject?: IProjectParentCustomerSource | null;
}

export interface IApiTaskProject extends IApiProjectReference {
  parentProject?: IApiProjectReference | null;
}

export interface ITaskFollowUpInput {
  waitingFor: string;
  followUpAt: string;
  expectedUpdatedAt: string;
}

export interface IQueueQuotation {
  id: string;
  status: TaskStatusType;
  waitingFor: string | null;
  followUpAt: string | null;
}

export interface IApiTask {
  id: string;
  title: string;
  isUrgent: boolean;
  createdAt: string;
  updatedAt: string;
  taskType: TaskType;
  createdById: string;
  dueDate: string | null;
  status: TaskStatusType;
  isCaseGeneral?: boolean;
  projectId: string | null;
  deletedAt: string | null;
  customerId: string | null;
  assigneeId: string | null;
  waitingFor?: string | null;
  followUpAt?: string | null;
  description: string | null;
  assignee?: IApiUser | null;
  createdBy?: IApiUser | null;
  urgencyMarkedAt: string | null;
  urgencyMarkedById: string | null;
  project?: IApiTaskProject | null;
  urgencyMarkedBy?: IApiUser | null;
  queueQuotation?: IQueueQuotation | null;
  customer?: IApiCustomerReference | null;
  caseChecklist?: ICaseItem[];
}

export interface IProtectedTaskSlot {
  id: string;
  available: boolean;
  taskType: ProtectedTaskType;
}

export interface ITaskQuery {
  search?: string;
  sort?: TaskSortType;
  projectId?: string | null;
  isUrgent?: boolean | null;
  customerId?: string | null;
  assigneeId?: string | null;
  taskType?: TaskType | null;
  unassigned?: boolean | null;
  status?: TaskStatusType | null;
}

export interface ITaskTableQuery {
  search: string;
  filterId: string;
  sort: TaskSortType;
  taskType?: TaskType | null;
}

export interface ITaskSummary {
  total: number;
  visible: number;
  sort?: TaskSortType;
}

export interface ITaskQueryRetry {
  refetchTasks: () => Promise<unknown>;
  refetchCounts: () => Promise<unknown>;
}

export type TTaskStatusCounts = Record<TaskStatusType, number>;

export interface ITaskCounts {
  total: number;
  urgent: number;
  byStatus: TTaskStatusCounts;
}

export interface ICreateTaskPayload {
  title: string;
  projectId: string;
  taskType: TaskType;
  description: string;
  waitingFor?: string;
  dueDate: string | null;
  assigneeId: string | null;
  /** Set together: the task starts out waiting for an answer or an approval from `waitingFor`. */
  status?: "waiting_for_response" | "sent_for_approval";
}

export type TUpdateTaskPayload = Partial<Omit<ICreateTaskPayload, "taskType">>;

export interface ITaskCreation {
  isUrgent: boolean;
  payload: ICreateTaskPayload;
}

export interface ITaskFormValues {
  title: string;
  dueDate: string;
  isUrgent: boolean;
  taskType: TaskType;
  description: string;
  waitingFor?: string;
  projectId: string | null;
  assigneeOptionId: string | null;
  waitingStatus?: "waiting_for_response" | "sent_for_approval" | "";
}

export interface ITaskLinkReader {
  getName: (task: IApiTask) => string;
  buildPath: (linkedId: string) => string;
  getId: (task: IApiTask) => string | null;
  getContextCustomer: (task: IApiTask) => IApiCustomerReference | null;
}

export type TaskFormFieldType =
  "title" | "dueDate" | "projectId" | "description" | "assigneeOptionId";

export type TTaskFormErrors = Partial<Record<TaskFormFieldType, string>>;

export type TTaskFormErrorEntry = [keyof TTaskFormErrors, string | null];

export type UrgencyChangeType = "set" | "clear";

export interface IUrgencyConfirmation {
  taskTitle: string;
  recipient: string;
  isBeforeSave: boolean;
  kind: UrgencyChangeType;
}

export interface IApiTaskTransition {
  id: string;
  taskId: string;
  createdAt: string;
  changedById: string;
  toStatus: TaskStatusType;
  changedBy?: IApiUser | null;
  fromStatus: TaskStatusType | null;
  changedByRole: UserRoleType | null;
}

export interface ITaskStatusChange {
  taskId: string;
  updatedAt?: string;
  status: TaskStatusType;
}

export interface ITaskStatusSnapshot {
  task: IApiTask | null;
  lists: { queryKey: QueryKey; status: TaskStatusType }[];
}
