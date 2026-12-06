import { quotationMoney } from "./quotation.utility";
import { theme } from "../constants/theme.constants";
import { QUOTATION_STATUS } from "../constants/quotation.constant";
import type { IApiApartmentCommercial } from "../interfaces/api.interface";
import { APARTMENT_COMMERCIAL_COPY } from "../constants/apartment.constant";

export interface IApartmentCommercialChip {
  label: string;
  dotColor: string;
  caption: string | null;
}

const QUOTATION_DOT_COLORS: Record<string, string> = {
  [QUOTATION_STATUS.DRAFT]: theme.palette.statusGray,
  [QUOTATION_STATUS.REVIEW]: theme.colors.warning,
  [QUOTATION_STATUS.APPROVED]: theme.colors.success,
  [QUOTATION_STATUS.CANCELLED]: theme.colors.error,
};

const PLAN_DOT_COLORS: Record<string, string> = {
  review: theme.colors.warning,
  ready: theme.palette.statusBlue,
  sent: theme.palette.statusBlue,
  returned: theme.colors.error,
  accepted: theme.colors.success,
  complete: theme.colors.success,
};

const lookup = (table: Readonly<Record<string, string>>, key: string, fallback: string): string =>
  table[key] ?? fallback;

export const getQuotationChip = (
  commercial: IApiApartmentCommercial | undefined,
): IApartmentCommercialChip | null => {
  const quotation = commercial?.quotation;
  if (!quotation) {
    return null;
  }
  if (commercial.hasOrder && quotation.status === QUOTATION_STATUS.APPROVED) {
    return {
      caption: quotation.number,
      dotColor: theme.colors.success,
      label: APARTMENT_COMMERCIAL_COPY.ORDERED,
    };
  }

  return {
    caption: quotation.number,
    label: lookup(APARTMENT_COMMERCIAL_COPY.QUOTATION, quotation.status, quotation.status),
    dotColor: lookup(QUOTATION_DOT_COLORS, quotation.status, theme.palette.statusGray),
  };
};

export const getOrderChip = (
  commercial: IApiApartmentCommercial | undefined,
): IApartmentCommercialChip | null =>
  commercial?.hasOrder
    ? { caption: null, dotColor: theme.colors.success, label: APARTMENT_COMMERCIAL_COPY.HAS_ORDER }
    : null;

export const getPlanChip = (
  commercial: IApiApartmentCommercial | undefined,
): IApartmentCommercialChip | null => {
  const plan = commercial?.plan;
  if (!plan) {
    return null;
  }

  return {
    label: lookup(APARTMENT_COMMERCIAL_COPY.PLAN, plan.status, plan.status),
    dotColor: lookup(PLAN_DOT_COLORS, plan.status, theme.palette.statusGray),
    caption: `${APARTMENT_COMMERCIAL_COPY.PLAN_VERSION} ${plan.version}`,
  };
};

export const getOrderAmount = (commercial: IApiApartmentCommercial | undefined): string | null =>
  commercial?.hasOrder && commercial.orderTotal ? quotationMoney(commercial.orderTotal) : null;
