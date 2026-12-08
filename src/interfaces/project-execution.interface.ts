import type { ExecutionMarkStateType } from "../constants/project-execution.constant";

export interface IExecutionMark {
  at: string;
  by: string;
  state: ExecutionMarkStateType;
}

export type TExecutionMarks = { [itemKey: string]: IExecutionMark };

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
  rows: IExecutionRow[];
  team: IExecutionTeamMember[];
}

export interface IExecutionMarksInput {
  itemKeys: string[];
  state: ExecutionMarkStateType | null;
}
