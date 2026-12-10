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

/** A plan of mine still with us (not sent, not in execution) that waited long enough. */
export interface IPlanFollowUpNotice {
  since: string;
  status: string;
  planId: string;
  projectId: string;
  projectName: string;
}

export interface IFollowUps {
  plans?: IPlanFollowUpNotice[];
  quotations: IFollowUpNotice[];
  /** My quotations still in draft. */
  openDrafts?: number;
  tasks: ITaskFollowUpNotice[];
}
