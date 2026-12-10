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

export interface ITrackingPlanRow {
  count: number;
  status: string;
}

export interface ITrackingAgentRow {
  won: number;
  sent: number;
  name: string | null;
}

export interface ITrackingMonthRow {
  won: number;
  sent: number;
  month: string;
}

export interface ITrackingReasonRow {
  count: number;
  reason: string;
}

export interface ITrackingPriceChange {
  at: string;
  summary: string;
  undone: boolean;
  by: string | null;
}

export interface ITracking {
  tasks: ITrackingTaskRow[];
  plans: ITrackingPlanRow[];
  months: ITrackingMonthRow[];
  agents: ITrackingAgentRow[];
  quotations: ITrackingQuotationRow[];
  cancelReasons: ITrackingReasonRow[];
  priceChanges: ITrackingPriceChange[];
}

export interface ITrackingSelection {
  /** null = the unassigned row. */
  assigneeId: string | null;
  taskType: TaskType | null;
}

export type TrackingCountsByType = { [type in TaskType]?: number };

export interface ITrackingEmployeeRow {
  id: string;
  name: string;
  total: number;
  urgent: number;
  byType: TrackingCountsByType;
}
