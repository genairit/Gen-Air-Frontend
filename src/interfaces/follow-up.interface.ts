export type FollowUpKindType = "stale_draft" | "awaiting_customer";

export interface IFollowUpNotice {
  since: string;
  number: string;
  quotationId: string;
  kind: FollowUpKindType;
  customerName: string | null;
}

export interface IFollowUps {
  quotations: IFollowUpNotice[];
}
