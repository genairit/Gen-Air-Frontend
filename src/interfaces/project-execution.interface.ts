import type { ExecutionMarkStateType } from "../constants/project-execution.constant";

export interface IExecutionMark {
  at: string;
  by: string;
  state: ExecutionMarkStateType;
}

export type TExecutionMarks = { [itemKey: string]: IExecutionMark };

export interface IExecutionItem {
  key: string;
  label: string;
}

export interface IExecutionStage {
  id: string;
  pct: number;
  name: string;
  items: IExecutionItem[];
}

/** A stage as edited: items are one text per line. */
export interface IExecutionStageDraft {
  pct: number;
  name: string;
  itemsText: string;
}

export interface IExecutionTermsInput {
  stages: { name: string; pct: number; items: string[] }[];
}

export interface IExecutionRow {
  name: string;
  projectId: string;
  floor: number | null;
  marks: TExecutionMarks;
  apartment: string | null;
}

export interface IExecutionTeamMember {
  name: string;
  userId: string;
}

export interface IProjectExecution {
  canMark: boolean;
  buildingId: string;
  canEditTeam: boolean;
  canEditTerms: boolean;
  rows: IExecutionRow[];
  stages: IExecutionStage[];
  team: IExecutionTeamMember[];
}

export interface IExecutionMarksInput {
  itemKeys: string[];
  state: ExecutionMarkStateType | null;
}
