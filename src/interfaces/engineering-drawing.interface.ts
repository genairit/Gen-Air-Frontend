import type {
  DRAWING_STATUS_LABELS,
  DRAWING_ACTION_LABELS,
} from "../constants/engineering-drawing.constant";

export type DrawingStatus = keyof typeof DRAWING_STATUS_LABELS;
export type DrawingAction = keyof typeof DRAWING_ACTION_LABELS;
export interface IDrawingEvent {
  at: string;
  note: string;
  actorId: string;
  checks: string[];
  actorName: string;
  recipient: string;
  status: DrawingStatus;
}
export interface IEngineeringDrawing {
  id: string;
  version: number;
  driveId: string;
  fileName: string;
  submitterId: string;
  checklist: string[];
  driveVersion: string;
  status: DrawingStatus;
  events: IDrawingEvent[];
  quotationId: string | null;
  quotationVersion: number | null;
}
export interface IDrawingDecision {
  note?: string;
  checks?: string[];
  recipient?: string;
  action: DrawingAction;
}
export interface IDrawingSubmission {
  driveFileId: string;
  quotationId?: string;
  previousVersion: number;
}
export interface IDrawingOrder {
  id: string;
  number: string;
  version: number;
}
