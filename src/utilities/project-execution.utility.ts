import {
  EXECUTION_MARK_STATES,
  type ExecutionMarkStateType,
} from "../constants/project-execution.constant";

import type {
  IExecutionStage,
  TExecutionMarks,
  IExecutionMarksInput,
  IExecutionStageDraft,
  IExecutionTermsInput,
} from "../interfaces/project-execution.interface";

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

export const stageDraftsOf = (stages: IExecutionStage[]): IExecutionStageDraft[] =>
  stages.map(stage => ({
    name: stage.name,
    pct: stage.pct,
    itemsText: stage.items.map(item => item.label).join("\n"),
  }));

export const draftTotalPct = (drafts: IExecutionStageDraft[]): number =>
  drafts.reduce((sum, draft) => sum + (Number.isFinite(draft.pct) ? draft.pct : 0), 0);

/** Stages without a name or without items are dropped; items are trimmed lines. */
export const termsInputOf = (drafts: IExecutionStageDraft[]): IExecutionTermsInput => ({
  stages: drafts
    .map(draft => ({
      name: draft.name.trim(),
      pct: Math.min(100, Math.max(0, Math.round(draft.pct) || 0)),
      items: draft.itemsText
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean),
    }))
    .filter(stage => stage.name && stage.items.length > 0),
});

/** Every marked item of a row, newest first: who marked it and when (the history under the row). */
export const executionHistory = (marks: TExecutionMarks, stages: IExecutionStage[]) =>
  stages
    .flatMap(stage =>
      stage.items.flatMap(item => {
        const mark = marks[item.key];
        return mark ? [{ stage: stage.name, label: item.label, ...mark }] : [];
      }),
    )
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

/** Amount of a stage out of the building's agreed total (before VAT), rounded to whole shekels. */
export const stageAmount = (total: number, pct: number): number => Math.round((total * pct) / 100);

export const isPipeMetres = (value: string): boolean =>
  value.trim() === "" || /^\d+(\.\d+)?$/.test(value.trim());
