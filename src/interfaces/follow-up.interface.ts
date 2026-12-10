export type FollowUpKindType = "stale_draft" | "awaiting_customer";

export interface IFollowUpNotice {
  since: string;
  number: string;
  sourceVersion: number | null;
  quotationId: string;
  kind: FollowUpKindType;
  customerName: string | null;
}

/** A task of mine waiting for an answer whose follow-up date has come. */
export interface ITaskFollowUpNotice {
  title: string;
  since: string;
  taskId: string;
  waitingFor: string | null;
  projectName: string | null;
}

export interface IFollowUps {
  quotations: IFollowUpNotice[];
  /** My quotations still in draft. */
  openDrafts?: number;
  tasks: ITaskFollowUpNotice[];
}
