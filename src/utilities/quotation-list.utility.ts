import {
  QUOTATION_LIST_TABS,
  type QuotationListTabType,
} from "../constants/quotation-list.constant";

import { QUOTATION_STATUS, type TQuotationStatus } from "../constants/quotation.constant";
import type { IQuotation, IQuotationStatusCounts } from "../interfaces/quotation.interface";

/** The status sent to the server; "open" and "all" are not statuses, so they load everything. */
export const tabToServerStatus = (tab: QuotationListTabType): TQuotationStatus | null =>
  tab === QUOTATION_LIST_TABS.OPEN ||
  tab === QUOTATION_LIST_TABS.FOLLOW ||
  tab === QUOTATION_LIST_TABS.ALL
    ? null
    : tab;

export const isOpenQuotation = (quotation: IQuotation) =>
  quotation.status !== QUOTATION_STATUS.CANCELLED;

export const filterQuotationsByTab = (quotations: IQuotation[], tab: QuotationListTabType) =>
  tab === QUOTATION_LIST_TABS.OPEN ? quotations.filter(isOpenQuotation) : quotations;

export const countForTab = (counts: IQuotationStatusCounts | null, tab: QuotationListTabType) => {
  if (!counts) return undefined;
  if (tab === QUOTATION_LIST_TABS.ALL) return counts.all;
  if (tab === QUOTATION_LIST_TABS.FOLLOW) return counts.followUp;
  if (tab === QUOTATION_LIST_TABS.OPEN) return counts.all - counts.cancelled;

  return counts[tab];
};

/** Total before VAT of the live (not cancelled) quotations in view. */
export const sumOpenPretax = (quotations: IQuotation[]) =>
  quotations
    .filter(isOpenQuotation)
    .reduce((sum, quotation) => sum + (Number(quotation.totals.pretax) || 0), 0);

export const quotationClientLabel = (quotation: IQuotation, noProject: string) =>
  [quotation.customerName, quotation.projectName ?? noProject, quotation.title]
    .filter(Boolean)
    .join(" · ");
