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
  TAMA_APARTMENTS: 'דירות תמ"א 38 (למשל 19,20,25-28 · "אין" אם אין)',
  TENANT_SHEET: "טבלת דיירים",
} as const;

export const PRICE_IMPORT_STATUS = {
  MATCHED: "matched",
  UNKNOWN: "unknown",
  INVALID: "invalid",
  UNCHANGED: "unchanged",
  DUPLICATE: "duplicate",
  AMBIGUOUS: "ambiguous",
} as const;

export type PriceImportStatusType = (typeof PRICE_IMPORT_STATUS)[keyof typeof PRICE_IMPORT_STATUS];

export const PRICE_IMPORT_LABELS = {
  [PRICE_IMPORT_STATUS.MATCHED]: "יתעדכן",
  [PRICE_IMPORT_STATUS.UNKNOWN]: "דירה לא נמצאה בבניין",
  [PRICE_IMPORT_STATUS.INVALID]: "שורה לא תקינה",
  [PRICE_IMPORT_STATUS.UNCHANGED]: "ללא שינוי",
  [PRICE_IMPORT_STATUS.DUPLICATE]: "דירה מופיעה יותר מפעם אחת",
  [PRICE_IMPORT_STATUS.AMBIGUOUS]: "מספר דירה כפול בבניין, יש לעדכן ידנית",
} as const;

export const MILESTONE_LIMITS = {
  MAX_COUNT: 20,
  LABEL_MAX_LENGTH: 100,
  TOTAL_PERCENT: 100,
} as const;

/** When a collection stage falls due (prototype MS_TRIG). */
export const MILESTONE_TRIGGER_LABELS = {
  sign: "בחתימה / מקדמה",
  plans: "אישור תוכניות (הנדסה)",
  exec: "תחילת ביצוע",
  supply: "אספקת ציוד",
  end: "סיום ביצוע / מסירה",
  manual: "ידני – מסמנים בגבייה",
} as const;
export type MilestoneTriggerType = keyof typeof MILESTONE_TRIGGER_LABELS;
export const MILESTONE_TRIGGER_VALUES = Object.keys(
  MILESTONE_TRIGGER_LABELS,
) as MilestoneTriggerType[];
export const MILESTONE_TRIGGER_TITLE = "מתי מגיע";

export const MILESTONE_PARSING = {
  PART_SEPARATOR: /[\n,;+]+/,
  PERCENT_IN_TEXT: /(\d{1,3}(?:\.\d{1,2})?)\s*%/,
  LABEL_EDGES: /^[\s\-–:]+|[\s\-–:]+$/g,
} as const;

export const PRICE_IMPORT_PARSING = {
  LINE_SEPARATOR: /\r?\n/,
  TAB: "\t",
  KEY_AND_PRICE: /^(.+?)[\s,;:]+([\d.,]+)$/,
  THOUSANDS: /^\d{1,3}(,\d{3})+(\.\d+)?$/,
  CURRENCY: /[₪\s]+$/,
} as const;

export const EXECUTION_DUE_COPY = {
  TITLE: "חשבון מצטבר לפי ביצוע",
  HINT: "לפי תנאי התשלום והתקדמות הביצוע · ללא מע״מ",
  TOTAL: "סך ההזמנות",
  DUE: "מגיע עד עכשיו",
  BILLED: "הוגש עד עכשיו",
  NEXT: "יתרה לחשבון הבא",
  WITHOUT_PRICE: (count: number) => `${count} דירות בלי מחיר מוסכם – אינן נספרות`,
} as const;

export const PROJECT_BILLING_COPY = {
  IMPORT_PRICES: "מחירון דירות מהיזם",
  IMPORT_TITLE: "עדכון מחירי דירות מהמחירון של היזם",
  IMPORT_HINT: "הדביקו שורות של מספר דירה ומחיר (אפשר להעתיק מאקסל), שורה לכל דירה",
  IMPORT_APPLY: "עדכון המחירים",
  IMPORT_NOTHING: "אין שורות לעדכון",
  IMPORT_PARTIAL_LIST: "הבניין גדול מ־200 דירות, חלק מהדירות לא נטענו ולכן יסומנו כלא נמצאו",
  IMPORT_LOADING: "טוען את דירות הבניין",
  IMPORT_COUNTS: "שורות לעדכון",
  MISSING_PRICES: "דירות ללא מחיר מוסכם",
  MILESTONES_TITLE: "שלבי גבייה",
  MILESTONES_EMPTY: "לא הוגדרו שלבי גבייה",
  EDIT_MILESTONES: "עריכת שלבים",
  SPLIT_FROM_TERMS: "פירוק מתנאי התשלום",
  ADD_MILESTONE: "הוספת שלב",
  REMOVE_MILESTONE: "הסרת שלב",
  MILESTONE_PERCENT: "אחוז",
  MILESTONE_LABEL: "שלב",
  MILESTONE_AMOUNT: "סכום",
  MILESTONE_REACHED: "הגיע זמן הגבייה",
  MILESTONE_PENDING: "טרם",
  MILESTONES_NOT_100: "סכום האחוזים אינו 100",
  INVALID_MILESTONE: "יש להזין שם שלב ואחוז בין 0 ל־100",
  DUE_NOW: "לגבות עכשיו",
  OPEN_SHEET: "פתיחת הטבלה",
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
