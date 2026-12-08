export const BUILDING_IMPORT_TIMEOUT_MS = 180_000;
export const BUILDING_IMPORT_TEMPLATE_FILENAME = "building-import-template.xlsx";

export const BUILDING_IMPORT_COPY = {
  BUTTON: "ייבוא בניינים",
  TITLE: "ייבוא בניינים מאקסל",
  TEMPLATE: "הורד תבנית אקסל",
  PICK: "בחר קובץ אקסל",
  HINT: "גיליון ״בניינים״: שם הבניין, סוג פרויקט, שם הלקוח / היזם, ח.פ., כתובת, הערות. הכתובת מאומתת מול Google, ויזם חדש נפתח לפי ח.פ. תחילה תוצג תצוגה מקדימה ורק אחריה ייווצרו הבניינים.",
  PREVIEW: "תצוגה מקדימה",
  READY: "מוכנות ליצירה",
  FAILED: "שורות עם שגיאה",
  CREATED: "נוצרו",
  CONFIRM: "צור בניינים",
  CLOSE: "סגור",
  CANCEL: "ביטול",
  NEW_CUSTOMER: "לקוח חדש",
  UPLOAD_ERROR: "העלאת הקובץ נכשלה. בדוק שהקובץ לפי התבנית ונסה שוב.",
  ROW: "שורה",
} as const;
