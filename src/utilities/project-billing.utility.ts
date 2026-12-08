import {
  isRecord,
  isNumber,
  isArrayOf,
  isNullableNumber,
  isNullableString,
} from "./guards/primitive.guard";

import {
  BILL_STATUS,
  PROFIT_PCT_PATTERN,
  type BillStatusType,
  MONEY_AMOUNT_PATTERN,
  PROJECT_BILLING_COPY,
  BUILDING_DETAILS_LIMITS,
  BUILDING_DETAILS_FIELDS,
} from "../constants/project-billing.constant";

import type {
  IApiMilestone,
  IBillFormValues,
  IApiProjectBill,
  IProjectBillInput,
  IApiDeveloperOrder,
  IDeveloperOrderInput,
  IApiProjectBillingRead,
  IApiAgreedPricesSummary,
  IApiDeveloperOrdersRead,
  IDeveloperOrderFormValues,
  IApiBuildingDeveloperDetails,
  IBuildingDeveloperDetailsInput,
  IBuildingDeveloperDetailsFormValues,
} from "../interfaces/project-billing.interface";

const MONEY_FORMAT = new Intl.NumberFormat("he-IL", {
  style: "currency",
  currency: "ILS",
  maximumFractionDigits: 2,
});

export const isBillStatus = (value: unknown): value is BillStatusType =>
  Object.values<unknown>(BILL_STATUS).includes(value);

export const isMoneyAmount = (value: string): boolean => MONEY_AMOUNT_PATTERN.test(value);

export const joinNonEmpty = (parts: (string | null)[]): string =>
  parts.filter(part => part !== null && part !== "").join(" · ");

export const getMoneyAmountError = ({
  amount,
  isRequired,
  isSubmitAttempted,
}: {
  amount: string;
  isRequired: boolean;
  isSubmitAttempted: boolean;
}): string => {
  const value = amount.trim();
  const isMissing = value.length === 0;
  const isInvalid = isMissing ? isRequired : !isMoneyAmount(value);

  return isSubmitAttempted && isInvalid ? PROJECT_BILLING_COPY.INVALID_AMOUNT : "";
};

export const formatMoney = (amount: number | string | null): string =>
  amount === null || amount === ""
    ? PROJECT_BILLING_COPY.NOT_SET
    : MONEY_FORMAT.format(Number(amount));

export const isApiDeveloperOrder = (value: unknown): value is IApiDeveloperOrder =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.amount === "string" &&
  typeof value.isMain === "boolean" &&
  typeof value.projectId === "string" &&
  isNullableString(value.notes) &&
  isNullableString(value.reference) &&
  isNullableString(value.orderDate);

const isApiAgreedPrices = (value: unknown): value is IApiAgreedPricesSummary =>
  isRecord(value) &&
  isNumber(value.sum) &&
  isNumber(value.apartmentCount) &&
  isNullableNumber(value.difference) &&
  isNumber(value.pricedApartmentCount);

const isApiBuildingDetails = (value: unknown): value is IApiBuildingDeveloperDetails =>
  isRecord(value) &&
  isNullableString(value.profitPct) &&
  isNullableString(value.paymentTerms) &&
  isNullableString(value.tenantSheetUrl) &&
  isNullableString(value.retentionTerms) &&
  isNullableString(value.insuranceTerms) &&
  isNullableString(value.tamaApartments);

export const isApiDeveloperOrdersRead = (value: unknown): value is IApiDeveloperOrdersRead =>
  isRecord(value) &&
  isNullableNumber(value.total) &&
  isApiBuildingDetails(value.details) &&
  isApiAgreedPrices(value.agreedPrices) &&
  isArrayOf(isApiDeveloperOrder)(value.orders);

export const isApiProjectBill = (value: unknown): value is IApiProjectBill =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.projectId === "string" &&
  typeof value.details === "string" &&
  isBillStatus(value.status) &&
  isNullableString(value.notes) &&
  isNullableString(value.paidAt) &&
  isNullableString(value.dealNo) &&
  isNullableString(value.billDate) &&
  isNullableString(value.receiptNo) &&
  isNullableString(value.approvedAt) &&
  isNullableString(value.paidAmount) &&
  isNullableString(value.taxInvoiceNo) &&
  isNullableString(value.submittedAmount);

const isApiMilestone = (value: unknown): value is IApiMilestone =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.label === "string" &&
  typeof value.percent === "string" &&
  typeof value.projectId === "string" &&
  typeof value.isReached === "boolean" &&
  typeof value.triggerEvent === "string" &&
  isNumber(value.position) &&
  isNullableNumber(value.amount);

export const isApiProjectBillingRead = (value: unknown): value is IApiProjectBillingRead =>
  isRecord(value) &&
  isArrayOf(isApiProjectBill)(value.bills) &&
  isArrayOf(isApiMilestone)(value.milestones) &&
  isRecord(value.summary) &&
  isNullableNumber(value.summary.dueNow) &&
  isNumber(value.summary.paid) &&
  isNumber(value.summary.submitted) &&
  isNullableNumber(value.summary.balance) &&
  isNullableNumber(value.summary.orderTotal);

const toOptionalText = (value: string): string | null => value.trim() || null;

export const toEmptyDeveloperOrderValues = (hasOrders: boolean): IDeveloperOrderFormValues => ({
  notes: "",
  amount: "",
  reference: "",
  orderDate: "",
  isMain: !hasOrders,
});

export const toDeveloperOrderValues = (order: IApiDeveloperOrder): IDeveloperOrderFormValues => ({
  amount: order.amount,
  isMain: order.isMain,
  notes: order.notes ?? "",
  reference: order.reference ?? "",
  orderDate: order.orderDate ?? "",
});

export const isDeveloperOrderValid = (values: IDeveloperOrderFormValues): boolean =>
  isMoneyAmount(values.amount.trim());

export const toDeveloperOrderInput = (values: IDeveloperOrderFormValues): IDeveloperOrderInput => ({
  amount: values.amount.trim(),
  isMain: values.isMain,
  notes: toOptionalText(values.notes),
  reference: toOptionalText(values.reference),
  orderDate: toOptionalText(values.orderDate),
});

export const toEmptyBillValues = (): IBillFormValues => ({
  notes: "",
  paidAt: "",
  dealNo: "",
  details: "",
  billDate: "",
  receiptNo: "",
  approvedAt: "",
  paidAmount: "",
  taxInvoiceNo: "",
  submittedAmount: "",
  status: BILL_STATUS.PENDING_APPROVAL,
});

export const toBillValues = (bill: IApiProjectBill): IBillFormValues => ({
  status: bill.status,
  details: bill.details,
  notes: bill.notes ?? "",
  paidAt: bill.paidAt ?? "",
  dealNo: bill.dealNo ?? "",
  billDate: bill.billDate ?? "",
  receiptNo: bill.receiptNo ?? "",
  approvedAt: bill.approvedAt ?? "",
  paidAmount: bill.paidAmount ?? "",
  taxInvoiceNo: bill.taxInvoiceNo ?? "",
  submittedAmount: bill.submittedAmount ?? "",
});

const isOptionalMoneyValid = (value: string): boolean =>
  !value.trim() || isMoneyAmount(value.trim());

export const isBillValid = (values: IBillFormValues): boolean =>
  values.details.trim().length > 0 &&
  isOptionalMoneyValid(values.paidAmount) &&
  isOptionalMoneyValid(values.submittedAmount);

export const toBillInput = (values: IBillFormValues): IProjectBillInput => ({
  status: values.status,
  details: values.details.trim(),
  notes: toOptionalText(values.notes),
  paidAt: toOptionalText(values.paidAt),
  dealNo: toOptionalText(values.dealNo),
  billDate: toOptionalText(values.billDate),
  receiptNo: toOptionalText(values.receiptNo),
  approvedAt: toOptionalText(values.approvedAt),
  paidAmount: toOptionalText(values.paidAmount),
  taxInvoiceNo: toOptionalText(values.taxInvoiceNo),
  submittedAmount: toOptionalText(values.submittedAmount),
});

export const isProfitPct = (value: string): boolean => PROFIT_PCT_PATTERN.test(value);

export const isHttpsUrl = (value: string): boolean =>
  URL.canParse(value) && new URL(value).protocol === "https:";

export const toBuildingDetailsValues = (
  details: IApiBuildingDeveloperDetails,
): IBuildingDeveloperDetailsFormValues => ({
  profitPct: details.profitPct ?? "",
  paymentTerms: details.paymentTerms ?? "",
  tenantSheetUrl: details.tenantSheetUrl ?? "",
  retentionTerms: details.retentionTerms ?? "",
  insuranceTerms: details.insuranceTerms ?? "",
  tamaApartments: details.tamaApartments ?? "",
});

const getOptionalError = (value: string, isValid: boolean, message: string): string => {
  const hasValue = value.trim().length > 0;

  return hasValue && !isValid ? message : "";
};

const getTermsError = (terms: string): string =>
  getOptionalError(
    terms,
    terms.trim().length <= BUILDING_DETAILS_LIMITS.TERMS_MAX_LENGTH,
    PROJECT_BILLING_COPY.TOO_LONG,
  );

export const getBuildingDetailsErrors = (values: IBuildingDeveloperDetailsFormValues) => ({
  profitPct: getOptionalError(
    values.profitPct,
    isProfitPct(values.profitPct.trim()),
    PROJECT_BILLING_COPY.INVALID_PCT,
  ),
  tenantSheetUrl: getOptionalError(
    values.tenantSheetUrl,
    isHttpsUrl(values.tenantSheetUrl.trim()) &&
      values.tenantSheetUrl.trim().length <= BUILDING_DETAILS_LIMITS.URL_MAX_LENGTH,
    PROJECT_BILLING_COPY.INVALID_URL,
  ),
  paymentTerms: getTermsError(values.paymentTerms),
  retentionTerms: getTermsError(values.retentionTerms),
  insuranceTerms: getTermsError(values.insuranceTerms),
});

export const getFirstBuildingDetailsError = (values: IBuildingDeveloperDetailsFormValues): string =>
  Object.values(getBuildingDetailsErrors(values)).find(error => error !== "") ?? "";

export const isBuildingDetailsValid = (values: IBuildingDeveloperDetailsFormValues): boolean =>
  getFirstBuildingDetailsError(values) === "";

export const toBuildingDetailsInput = (
  values: IBuildingDeveloperDetailsFormValues,
): IBuildingDeveloperDetailsInput => ({
  developerProfitPct: toOptionalText(values.profitPct),
  tenantSheetUrl: toOptionalText(values.tenantSheetUrl),
  developerPaymentTerms: toOptionalText(values.paymentTerms),
  developerRetentionTerms: toOptionalText(values.retentionTerms),
  developerInsuranceTerms: toOptionalText(values.insuranceTerms),
  tamaApartments: toOptionalText(values.tamaApartments),
});

export const getDifferenceLabel = (difference: number | null): string =>
  difference === null || difference === 0
    ? PROJECT_BILLING_COPY.PRICES_MATCH
    : formatMoney(difference);

export interface IBuildingDetailTile {
  label: string;
  value: string;
  isLtr: boolean;
  href: string | null;
}

export const toBuildingDetailTiles = (
  details: IApiBuildingDeveloperDetails,
): IBuildingDetailTile[] => {
  const notSet = PROJECT_BILLING_COPY.NOT_SET;
  const textTile = (label: string, value: string | null): IBuildingDetailTile => ({
    label,
    isLtr: false,
    href: null,
    value: value ?? notSet,
  });

  return [
    {
      isLtr: true,
      href: null,
      label: BUILDING_DETAILS_FIELDS.PROFIT_PCT,
      value: details.profitPct ? `${details.profitPct}%` : notSet,
    },
    textTile(BUILDING_DETAILS_FIELDS.PAYMENT_TERMS, details.paymentTerms),
    textTile(BUILDING_DETAILS_FIELDS.RETENTION_TERMS, details.retentionTerms),
    textTile(BUILDING_DETAILS_FIELDS.INSURANCE_TERMS, details.insuranceTerms),
    textTile(BUILDING_DETAILS_FIELDS.TAMA_APARTMENTS, details.tamaApartments),
    {
      isLtr: false,
      href: details.tenantSheetUrl,
      label: BUILDING_DETAILS_FIELDS.TENANT_SHEET,
      value: details.tenantSheetUrl ? PROJECT_BILLING_COPY.OPEN_SHEET : notSet,
    },
  ];
};
