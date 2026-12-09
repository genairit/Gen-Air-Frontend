export const QUOTATION_SCAN_TIMEOUT_MS = 150_000;
export const QUOTATION_SCAN_MAX_BYTES = 10 * 1024 * 1024;
export const QUOTATION_SCAN_DEFAULT_SECTION = "יובא מהצעה ישנה";

export const QUOTATION_SCAN_COPY = {
  BUTTON: "יצירה מהצעה ישנה (PDF)",
  TITLE: "יצירה מהצעה ישנה",
  READING: "קוראים את ההצעה…",
  WARNING:
    "הקריאה אוטומטית ועלולה לטעות. עוברים על השורות מול הקובץ המקורי לפני היצירה. ההצעה החדשה תקבל מספר חדש ותצא בשם החברה.",
  NOT_PDF: "יש לבחור קובץ PDF עם טקסט (עד 10MB).",
  MATCHED: "נמצא במחירון",
  SUGGESTED: "הצעה מהמחירון – לאישור",
  MISSING: "לא נמצא במחירון – לא ייכלל",
  USE_SUGGESTION: "להשתמש בפריט המוצע",
  USE_TODAY_PRICE: "לעדכן למחיר המחירון של היום",
  CREATE: "יצירת הצעה",
  CANCEL: "ביטול",
  NOTHING_TO_CREATE: "אין שורות שאפשר ליצור. כל השורות לא נמצאו במחירון.",
  DISCOUNT_NOTE: "הנחה בהצעה הישנה (לא נכנסת אוטומטית): ",
  EXCLUDED_NOTE: "שורות שלא נכללו: ",
} as const;
