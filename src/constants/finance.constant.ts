import { FINANCE_FILTERS } from "../utilities/finance.utility";

export const FINANCE_COPY = {
  CLIENT: "לקוח",
  PROJECT: "פרויקט",
  PHASE: "שלב",
  ORDERS: "הזמנות",
  PAID: "שולם",
  BALANCE: "יתרה",
  DUE_NOW: "לגבות עכשיו",
  TILE_BALANCE: "יתרה לגבייה · לפני מע״מ",
  TILE_DUE_NOW: "לגבות עכשיו (לפי תנאי תשלום)",
  TILE_ORDERS: "סה״כ הזמנות",
  TILE_SUBMITTED: "הוגש",
  TILE_PAID: "שולם",
  SEARCH_PLACEHOLDER: "חיפוש לקוח או פרויקט",
  EMPTY_TITLE: "עוד אין נתוני גבייה",
  EMPTY_DESCRIPTION: "פרויקט מופיע כאן כשיש לבניין הזמנת יזם או חשבון.",
  NO_MATCH: "לא נמצאו פרויקטים",
  LOADING: "טוען נתוני גבייה…",
} as const;

export const UNSEEN_ORDERS_COPY = {
  TITLE: "הזמנות חדשות",
  SUBTITLE: "הזמנות שנפתחו וממתינות שהגבייה תראה אותן",
  OPEN: "פתיחה",
  SEEN: "ראיתי",
  ORDERED: (when: string, by: string): string => `נפתחה ${when}${by ? ` ע״י ${by}` : ""}`,
} as const;

export const FINANCE_FILTER_LABELS = {
  [FINANCE_FILTERS.NOW]: "לגבות עכשיו",
  [FINANCE_FILTERS.BALANCE]: "יש יתרה",
  [FINANCE_FILTERS.ALL]: "הכל",
} as const;

export const FINANCE_FILTER_ORDER = [
  FINANCE_FILTERS.NOW,
  FINANCE_FILTERS.BALANCE,
  FINANCE_FILTERS.ALL,
] as const;

export const FINANCE_TABLE_MIN_WIDTH = 760;
