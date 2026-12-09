import { QUOTATION_STATUS } from "../constants/quotation.constant";
import type { IQuotation } from "../interfaces/quotation.interface";

const isZero = (amount: string): boolean => Number(amount) === 0;

/** An untouched draft (prototype isEmptyDraft): a live draft with no priced lines. */
export const isEmptyDraft = (quotation: IQuotation): boolean =>
  quotation.status === QUOTATION_STATUS.DRAFT &&
  !quotation.archivedAt &&
  isZero(quotation.totals.subtotal) &&
  quotation.sections.every(section => section.items.length === 0);

/** The newest empty draft of a list ordered newest first, so a second "new quote" opens it instead. */
export const findEmptyDraft = <T extends IQuotation>(quotations: T[]): T | null =>
  quotations.find(isEmptyDraft) ?? null;
