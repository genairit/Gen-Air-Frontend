import type { IExecutionStage } from "../constants/project-execution.constant";
import type {
  IExecutionMarksInput,
  TExecutionMarks,
} from "../interfaces/project-execution.interface";
import {
  EXECUTION_MARK_STATES,
  type ExecutionMarkStateType,
} from "../constants/project-execution.constant";

/** A stage is billable once every item is done or marked not relevant. */
export const isStageComplete = (marks: TExecutionMarks, stage: IExecutionStage): boolean =>
  stage.items.every(item => Boolean(marks[item.key]));

/** Click cycle of one item: open → done → not relevant → open. */
export const nextMarkState = (
  current: ExecutionMarkStateType | undefined,
): ExecutionMarkStateType | null => {
  if (!current) return EXECUTION_MARK_STATES.DONE;
  return current === EXECUTION_MARK_STATES.DONE ? EXECUTION_MARK_STATES.NOT_RELEVANT : null;
};

/** The "whole stage" button: finish every open item, or undo the done ones (not-relevant items stay). */
export const stageMarksInput = (
  marks: TExecutionMarks,
  stage: IExecutionStage,
): IExecutionMarksInput | null => {
  if (isStageComplete(marks, stage)) {
    const done = stage.items.filter(item => marks[item.key]?.state === EXECUTION_MARK_STATES.DONE);
    return done.length ? { itemKeys: done.map(item => item.key), state: null } : null;
  }
  const open = stage.items.filter(item => !marks[item.key]);
  return { itemKeys: open.map(item => item.key), state: EXECUTION_MARK_STATES.DONE };
};

/** Share of the row's items that are marked, 0–100. */
export const executionProgress = (marks: TExecutionMarks, stages: IExecutionStage[]): number => {
  const total = stages.reduce((sum, stage) => sum + stage.items.length, 0);
  const marked = stages.reduce(
    (sum, stage) => sum + stage.items.filter(item => marks[item.key]).length,
    0,
  );
  return total ? Math.round((marked / total) * 100) : 0;
};

/** Floor then apartment number, numbers compared as numbers, rows without either last. */
export const executionRowLabel = (row: {
  name: string;
  floor: number | null;
  apartment: string | null;
}): string => {
  const parts = [row.apartment ? `דירה ${row.apartment}` : row.name];
  if (row.floor !== null) parts.push(`קומה ${row.floor}`);
  return parts.join(" · ");
};
