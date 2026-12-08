import { TRACKING_COPY } from "../constants/tracking.constant";
import type { ITrackingTaskRow, ITrackingEmployeeRow } from "../interfaces/tracking.interface";

/** Groups the per-(employee, type) counts into one row per employee, busiest first. */
export const toEmployeeRows = (tasks: ITrackingTaskRow[]): ITrackingEmployeeRow[] => {
  const rows = new Map<string, ITrackingEmployeeRow>();

  for (const task of tasks) {
    const id = task.assigneeId ?? "none";
    const row = rows.get(id) ?? {
      id,
      name: task.assigneeName ?? TRACKING_COPY.UNASSIGNED,
      total: 0,
      urgent: 0,
      byType: {},
    };
    row.total += task.open;
    row.urgent += task.urgent;
    row.byType[task.taskType] = (row.byType[task.taskType] ?? 0) + task.open;
    rows.set(id, row);
  }

  return [...rows.values()].sort((a, b) => b.urgent - a.urgent || b.total - a.total);
};
