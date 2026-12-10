export interface IFinanceRow {
  paid: number;
  projectId: string;
  submitted: number;
  projectName: string;
  phase: string | null;
  stage: string | null;
  dueNow: number | null;
  balance: number | null;
  handler: string | null;
  orderTotal: number | null;
  followUpOn: string | null;
  customerName: string | null;
}

export interface IFinanceMonth {
  month: string;
  submitted: number;
  collected: number;
}

export interface ICollectionPatch {
  stage?: string | null;
  handler?: string | null;
  followUpOn?: string | null;
}
