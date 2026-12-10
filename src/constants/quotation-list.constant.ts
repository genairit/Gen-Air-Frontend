import { theme } from "./theme.constants";
import { QUOTATION_STATUS, type TQuotationStatus } from "./quotation.constant";

export const QUOTATION_LIST_TABS = {
  OPEN: "open",
  FOLLOW: "follow",
  ALL: "all",
  ...QUOTATION_STATUS,
} as const;

export type QuotationListTabType = (typeof QUOTATION_LIST_TABS)[keyof typeof QUOTATION_LIST_TABS];

export const QUOTATION_LIST_TAB_ORDER: QuotationListTabType[] = [
  QUOTATION_LIST_TABS.OPEN,
  QUOTATION_LIST_TABS.FOLLOW,
  QUOTATION_LIST_TABS.ALL,
  QUOTATION_LIST_TABS.DRAFT,
  QUOTATION_LIST_TABS.REVIEW,
  QUOTATION_LIST_TABS.APPROVED,
  QUOTATION_LIST_TABS.CANCELLED,
];

export const QUOTATION_LIST_TAB_LABELS: Record<QuotationListTabType, string> = {
  open: "פתוחות",
  follow: "למעקב (3+ ימים)",
  all: "הכל",
  draft: "טיוטה",
  review: "ממתינות לאישור",
  approved: "אושרו – לשליחה",
  cancelled: "בוטלו",
};

export const QUOTATION_STATUS_DOT_COLORS: Record<TQuotationStatus, string> = {
  draft: theme.palette.statusGray,
  review: theme.palette.airBlueOutline,
  approved: theme.palette.primary,
  cancelled: theme.palette.danger,
};

export const NEW_QUOTATION_POPUP_COPY = {
  TITLE: "הצעה חדשה: באיזה תיק?",
  SEARCH: "חיפוש תיק לפי שם, קוד, כתובת או לקוח",
  EMPTY: "לא נמצא תיק מתאים",
  CANCEL: "ביטול",
  BUTTON: "הצעה חדשה",
} as const;

export const QUOTATION_LIST_COPY = {
  SEARCH_PLACEHOLDER: "חיפוש מספר, לקוח, פרויקט",
  MINE: "שלי",
  ARCHIVE: "ארכיון",
  ARCHIVED_TAG: "ארכיון",
  EMPTY: "אין הצעות מחיר להצגה",
  LOADING: "טוען הצעות מחיר…",
  NUMBER: "מספר",
  CLIENT_PROJECT: "לקוח · פרויקט",
  STATUS: "סטטוס",
  AGENT: "סוכן",
  UPDATED: "עודכנה",
  PRETAX: "לפני מע״מ",
  NO_PROJECT: "ללא פרויקט",
} as const;

export const QUOTATION_LIST_MIN_WIDTH = 760;
export const OPEN_TAB_MIN_ROWS = 20;
