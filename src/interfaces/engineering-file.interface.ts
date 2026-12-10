import type { TaskType } from "../constants/task-type.constant";
import type { TaskStatusType } from "../constants/task.constant";

export interface ICaseItem {
  id: string;
  text: string;
  done: boolean;
  stage?: string | null;
  /** YYYY-MM-DD */
  due?: string | null;
  doneAt?: string | null;
  doneBy?: string | null;
}

export interface ICaseTask {
  id: string;
  type: TaskType;
  owner: string | null;
  status: TaskStatusType;
  checklist: ICaseItem[];
  waitingFor: string | null;
  followUpAt: string | null;
}

export interface IEngineeringFile {
  tasks: ICaseTask[];
  owner: string | null;
  ownerId?: string | null;
  billingHandler?: string | null;
  billingHandlerId?: string | null;
  milestone: "quotation" | "order" | "review" | "complete";
  drawing: { id: string; version: number; status: string } | null;
  actions: {
    start: boolean;
    assignHandler?: boolean;
    updateChecklist: boolean;
    submitDrawing: boolean;
    approveDrawing: boolean;
    editQuotation: boolean;
    approveQuotation: boolean;
  };
  quotation: {
    id: string;
    number: string;
    version: number;
    status: string;
    sent: boolean;
    accepted: boolean;
    recipient: string | null;
    followUpAt: string | null;
  } | null;
}
