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
export type PlanFileSlot = "dwg" | "rvt" | "pdf" | "zip";
export interface IPlanFile {
  id: string;
  at: string;
  by: string;
  url: string;
  ver: number;
  title: string;
  folder: string;
  modified: string;
}
export type TPlanFiles = Partial<Record<PlanFileSlot, IPlanFile>>;
export type TPlanSnapshot = Partial<
  Record<PlanFileSlot, { id: string; title: string; modified: string }>
>;
export interface IPlanDrift {
  id: string;
  url: string;
  sent: string;
  title: string;
  folder: string;
  modified: string;
  slot: PlanFileSlot;
}
export interface IPlanReview {
  at: string;
  by: string;
  note: string;
  items: string[];
}
export interface IPlanSend {
  at: string;
  by: string;
  to: string;
  note: string;
  files: { title: string; url: string }[];
}
export interface IEngineeringDrawing {
  id: string;
  version: number;
  checks: string[];
  files: TPlanFiles;
  sends: IPlanSend[];
  submitterId: string;
  checklist: string[];
  status: DrawingStatus;
  driveId: string | null;
  fileName: string | null;
  events: IDrawingEvent[];
  fileHistory: IPlanFile[];
  quotationId: string | null;
  review: IPlanReview | null;
  driveVersion: string | null;
  quotationVersion: number | null;
  driveDrift: IPlanDrift[] | null;
  execSnapshot: TPlanSnapshot | null;
  clientSnapshot: TPlanSnapshot | null;
  driftAcks: { at: string; by: string; items: IPlanDrift[] }[];
}
export interface IDrawingDecision {
  note?: string;
  checks?: string[];
  recipient?: string;
  action: DrawingAction;
}
export interface IDrawingSubmission {
  note?: string;
  driveFileId: string;
  previousVersion: number;
}
