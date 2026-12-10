import {
  MY_CASES_COPY,
  MY_CASE_SECTIONS,
  type MyCaseSectionType,
} from "../constants/my-cases.constant";

import { TASK_STATUSES } from "../constants/task.constant";
import type { IApiTask } from "../interfaces/task.interface";

export const NO_PROJECT_KEY = "—";

export interface IMyCase {
  key: string;
  title: string;
  place: string;
  tasks: IApiTask[];
  updatedAt: number;
  projectId: string | null;
  customerId: string | null;
  section: MyCaseSectionType;
}

const WAITING_STATUSES: string[] = [
  TASK_STATUSES.WAITING_FOR_RESPONSE,
  TASK_STATUSES.SENT_FOR_APPROVAL,
];

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export const isOpenTask = (task: IApiTask) => task.status !== TASK_STATUSES.COMPLETED;

/** Urgent = marked urgent, or its due date is today or earlier (the prototype's "isOver"). */
export const isUrgentTask = (task: IApiTask, now: Date = new Date()) => {
  if (task.isUrgent) return true;
  if (!task.dueDate) return false;
  const due = new Date(task.dueDate);

  return !Number.isNaN(due.getTime()) && startOfDay(due) <= startOfDay(now);
};

export const summarizeMyTasks = (tasks: IApiTask[], now: Date = new Date()) => ({
  urgent: tasks.filter(task => isUrgentTask(task, now)).length,
  waiting: tasks.filter(task => task.status === TASK_STATUSES.WAITING_FOR_RESPONSE).length,
  approval: tasks.filter(task => task.status === TASK_STATUSES.SENT_FOR_APPROVAL).length,
});

const caseKeyOf = (task: IApiTask) =>
  task.projectId ?? (task.customerId ? `customer:${task.customerId}` : `task:${task.id}`);

/** The building a task belongs to (an apartment task counts under its building), or the loose-task key. */
export const projectKeyOf = (task: IApiTask) =>
  task.project?.parentProject?.id ?? task.projectId ?? NO_PROJECT_KEY;

export const projectFilterOptions = (tasks: IApiTask[]) => {
  const byKey = new Map<string, string>();
  tasks.forEach(task =>
    byKey.set(
      projectKeyOf(task),
      task.project?.parentProject?.name ?? task.project?.name ?? MY_CASES_COPY.NO_PROJECT,
    ),
  );

  return [...byKey.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "he"));
};

const placeOf = (task: IApiTask) => {
  const parent = task.project?.parentProject?.name;

  return parent && task.project ? `${parent} · ${task.project.name}` : "";
};

/** One row per project (or client / loose task), with its open tasks side by side. */
export const groupMyCases = (tasks: IApiTask[], now: Date = new Date()): IMyCase[] => {
  const groups = new Map<string, IApiTask[]>();
  tasks.forEach(task =>
    groups.set(caseKeyOf(task), [...(groups.get(caseKeyOf(task)) ?? []), task]),
  );

  return [...groups.entries()]
    .map(([key, group]) => {
      const first = group[0];
      const isUrgent = group.some(task => isUrgentTask(task, now));
      const isWaiting = group.every(task => WAITING_STATUSES.includes(task.status));
      const section = isUrgent
        ? MY_CASE_SECTIONS.URGENT
        : isWaiting
          ? MY_CASE_SECTIONS.WAITING
          : MY_CASE_SECTIONS.MINE;

      return {
        key,
        section,
        tasks: group,
        place: placeOf(first),
        projectId: first.projectId,
        customerId: first.customerId,
        title: first.project?.name ?? first.customer?.name ?? first.title,
        updatedAt: Math.max(...group.map(task => new Date(task.updatedAt).getTime())),
      };
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
};

/** Apartments (and the whole building) that have my tasks inside one building: the second filter. */
export const apartmentFilterOptions = (tasks: IApiTask[], buildingKey: string) => {
  const byKey = new Map<string, string>();
  tasks
    .filter(task => projectKeyOf(task) === buildingKey)
    .forEach(task =>
      byKey.set(
        task.projectId ?? NO_PROJECT_KEY,
        task.project?.parentProject ? task.project.name : MY_CASES_COPY.WHOLE_PROJECT,
      ),
    );

  return [...byKey.entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, "he", { numeric: true }));
};

/** Slot chip label: the task type, with the open checklist items while the task has any. */
export const openItemCount = (task: IApiTask) =>
  (task.caseChecklist ?? []).filter(item => !item.done).length;
