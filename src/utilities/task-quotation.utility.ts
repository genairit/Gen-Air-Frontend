import { QUOTATION_STATUS } from "../constants/quotation.constant";
import type { ITaskQuotationSummary } from "../interfaces/task-quotation.interface";

export const orderTaskQuotations = (
  quotations: readonly ITaskQuotationSummary[],
): ITaskQuotationSummary[] =>
  [...quotations].sort((first, second) => Number(second.isPrimary) - Number(first.isPrimary));

/** A quote that has not gone out yet: still a draft or in review, or approved but never sent to the customer. */
export const isUnsentQuotation = (quotation: ITaskQuotationSummary): boolean =>
  quotation.status === QUOTATION_STATUS.DRAFT ||
  quotation.status === QUOTATION_STATUS.REVIEW ||
  (quotation.status === QUOTATION_STATUS.APPROVED && !quotation.isSent);
