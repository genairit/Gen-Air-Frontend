import type { TaskStatusType } from "../constants/task.constant";

export interface IProgressLatest {
  title: string;
  taskType: string;
  updatedAt: string;
  assignee: string | null;
  status: TaskStatusType;
}

export interface IProgressRow {
  name: string;
  projectId: string;
  taskCount: number;
  floor: number | null;
  apartment: string | null;
  latest: IProgressLatest | null;
}

export interface IProgressOpenTask {
  id: string;
  title: string;
  taskType: string;
  isUrgent: boolean;
  projectName: string;
  assignee: string | null;
  status: TaskStatusType;
}

export interface IProjectProgress {
  rows: IProgressRow[];
  openTaskCount: number;
  openTasks: IProgressOpenTask[];
}
