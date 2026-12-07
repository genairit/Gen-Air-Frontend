export const MONEY_AMOUNT_PATTERN = /^\d{1,11}(?:\.\d{1,2})?$/;

export const BILL_STATUS = {
  PENDING_APPROVAL: "ממתין לאישור",
  APPROVED: "אושר",
  PAID: "שולם",
} as const;

export type BillStatusType = (typeof BILL_STATUS)[keyof typeof BILL_STATUS];

export const BILL_STATUS_OPTIONS = Object.values(BILL_STATUS).map(status => ({
  value: status,
  label: status,
}));

export const PROFIT_PCT_PATTERN = /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/;

export const BUILDING_DETAILS_LIMITS = {
  TERMS_MAX_LENGTH: 500,
  URL_MAX_LENGTH: 2000,
} as const;

export const BUILDING_DETAILS_FIELDS = {
  PROFIT_PCT: "אחוז רווח יזם",
  PAYMENT_TERMS: "תנאי תשלום",
  RETENTION_TERMS: "עכבון",
  INSURANCE_TERMS: "ביטוח",
  TENANT_SHEET: "טבלת דיירים",
  OPEN_SHEET: "פתיחת הטבלה",
} as const;

export const PROJECT_BILLING_COPY = {
  DETAILS_TITLE: "תנאי הזמנת יזם",
  EDIT_DETAILS: "עריכת תנאים",
  INVALID_PCT: "יש להזין אחוז בין 0 ל־100 עם עד שתי ספרות אחרי הנקודה",
  INVALID_URL: "יש להזין קישור תקין שמתחיל ב־https",
  TOO_LONG: "הטקסט ארוך מדי",
  APARTMENTS: "דירות בבניין",
  PRICED_APARTMENTS: "דירות עם מחיר הזמנה",
  PRICES_SUM: "סכום מחירי הדירות",
  PRICES_DIFFERENCE: "הפרש מהזמנת היזם",
  PRICES_MATCH: "הסכום תואם להזמנה",
  ADD_ORDER: "הוספת הזמנת יזם",
  ADD_BILL: "הוספת חשבון חלקי",
  EDIT: "עריכה",
  DELETE: "מחיקה",
  CANCEL: "ביטול",
  SAVE: "שמירה",
  MAIN_ORDER: "הזמנה ראשית",
  LOADING: "טוען נתוני הזמנת יזם",
  RETRY: "ניסיון חוזר",
  ORDERS_TITLE: "הזמנת יזם",
  ORDERS_EMPTY: "לא הוזנה עדיין הזמנת יזם לבניין",
  ORDERS_TOTAL: "סה״כ הזמנות יזם",
  BILLS_TITLE: "חשבונות חלקיים וגבייה",
  BILLS_EMPTY: "לא הוזנו עדיין חשבונות חלקיים",
  SUBMITTED: "הוגש",
  PAID: "שולם",
  BALANCE: "יתרה לגבייה",
  NOT_SET: "לא הוזן",
  INVALID_AMOUNT: "יש להזין סכום עם עד שתי ספרות אחרי הנקודה",
  DELETE_ORDER_TITLE: "מחיקת הזמנת יזם",
  DELETE_BILL_TITLE: "מחיקת חשבון חלקי",
  DELETE_CONFIRM: "המחיקה אינה ניתנת לביטול. להמשיך?",
} as const;

export const DEVELOPER_ORDER_FIELDS = {
  AMOUNT: "סכום",
  DATE: "תאריך",
  REFERENCE: "מספר הזמנה",
  NOTES: "הערות",
  IS_MAIN: "הזמנה ראשית",
} as const;

export const BILL_FIELDS = {
  DETAILS: "פירוט",
  DATE: "תאריך",
  SUBMITTED: "סכום שהוגש",
  PAID: "סכום ששולם",
  STATUS: "סטטוס",
  APPROVED_AT: "תאריך אישור",
  PAID_AT: "תאריך תשלום",
  DEAL_NO: "מספר עסקה",
  TAX_INVOICE_NO: "חשבונית מס",
  RECEIPT_NO: "קבלה",
  NOTES: "הערות",
} as const;
