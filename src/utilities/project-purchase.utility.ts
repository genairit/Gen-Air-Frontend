import type { IProjectBoqSummary } from "../interfaces/project-boq.interface";
import { PROJECT_PURCHASE_COPY } from "../constants/project-purchase.constant";

interface IPurchaseBillStatus {
  status: string;
  label: string;
}

export const purchaseBillStatus = (bill: IProjectBoqSummary): IPurchaseBillStatus => {
  const isDraft = bill.revision === 0 || bill.lineCount === 0;

  if (isDraft) {
    return { status: PROJECT_PURCHASE_COPY.STATUS.DRAFT, label: PROJECT_PURCHASE_COPY.DRAFT_LABEL };
  }

  return {
    status: PROJECT_PURCHASE_COPY.STATUS.SAVED,
    label: PROJECT_PURCHASE_COPY.SAVED_LABEL(bill.revision),
  };
};
