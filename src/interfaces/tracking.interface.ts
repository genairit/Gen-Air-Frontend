import type { TaskType } from "../constants/task-type.constant";

export interface ITrackingTaskRow {
  open: number;
  urgent: number;
  taskType: TaskType;
  assigneeId: string | null;
  assigneeName: string | null;
}

export interface ITrackingQuotationRow {
  count: number;
  status: string;
}

export interface ITracking {
  tasks: ITrackingTaskRow[];
  quotations: ITrackingQuotationRow[];
}

export type TrackingCountsByType = { [type in TaskType]?: number };

export interface ITrackingEmployeeRow {
  id: string;
  name: string;
  total: number;
  urgent: number;
  byType: TrackingCountsByType;
}
