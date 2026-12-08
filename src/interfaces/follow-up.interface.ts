export type FollowUpKindType = "stale_draft" | "awaiting_customer";

export interface IFollowUpNotice {
  since: string;
  number: string;
  sourceVersion: number | null;
  quotationId: string;
  kind: FollowUpKindType;
  customerName: string | null;
}

export interface IFollowUps {
  quotations: IFollowUpNotice[];
}
