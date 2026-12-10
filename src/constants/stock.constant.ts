export const STOCK_COPY = {
  CODE: "מק״ט",
  DESCRIPTION: "תיאור",
  QUANTITY: "כמות",
  UNIT: "יחידה",
  LOCATION: "מיקום",
  NOTES: "הערות",
  SEARCH_PLACEHOLDER: "חיפוש מק״ט, תיאור או מיקום",
  EMPTY_TITLE: "מלאי במחסן",
  EMPTY_DESCRIPTION:
    "רשימת המלאי עוד לא הועלתה. כשהרשימה תגיע היא תופיע כאן – פריט, כמות ומיקום במחסן.",
  NO_MATCH: "לא נמצאו פריטים",
  IMPORT: "ייבוא מלאי מאקסל",
  IMPORT_TITLE: "ייבוא רשימת מלאי",
  IMPORT_HINT:
    'גיליון אחד בשם "מלאי": מק״ט, תיאור, כמות, יחידה, מיקום והערות. שורה עם מק״ט קיים מעדכנת אותו, מק״ט חדש נוסף.',
  IMPORT_TEMPLATE: "הורדת תבנית",
  IMPORT_PICK: "בחירת קובץ",
  IMPORT_REMOVE: "למחוק פריטים שאינם בקובץ",
  IMPORT_CONFIRM: "ייבוא",
  IMPORT_CANCEL: "ביטול",
  IMPORT_CLOSE: "סגירה",
  IMPORT_ERROR: "הייבוא נכשל",
  IMPORT_NEW: "חדש",
  IMPORT_UPDATE: "עדכון",
  IMPORT_PREVIEW: "תצוגה מקדימה",
  IMPORT_DONE: "הייבוא הושלם",
  LOADING: "טוען מלאי…",
} as const;

export const STOCK_TABLE_MIN_WIDTH = 720;

export const STOCK_IMPORT_TEMPLATE_FILENAME = "stock-import-template.xlsx";
export const STOCK_IMPORT_TIMEOUT_MS = 120_000;
