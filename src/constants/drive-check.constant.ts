export const DRIVE_CHECK_COPY = {
  NAMES_TITLE: "שמות התיקיות בדרייב",
  NAMES_HINT: "בדיקה בלבד – לא משנים ולא מוחקים כלום בדרייב.",
  SIMILAR: "תיקיות עם שם קרוב לסטנדרט (משמשות כמו שהן)",
  MISSING: "חסרות",
  OTHER: "לא בסטנדרט",
  OTHER_FILES: (count: number) => `יש בה ${count} קבצים · לא למחוק, להעביר לתיקייה המתאימה`,
  OTHER_EMPTY: "ריקה",
  TWINS_TITLE: "לפרויקט יש בדרייב תיקייה כפולה עם אותו שם",
  TWINS_HINT:
    "חומר שנשמר שם לא נראה כאן. כדי לסדר: להעביר את הקבצים לתיקיית הפרויקט ולמחוק את הכפולה.",
  TWIN_FILES: (count: number) => `${count} קבצים`,
  OPEN: "פתיחה בדרייב",
  BULK_BUTTON: "קישור תיקיות קיימות",
  BULK_TITLE: "קישור תיקיות דרייב קיימות",
  BULK_LOADING: "קוראים את רשימת התיקיות בדרייב…",
  BULK_NONE: "לכל הפרויקטים כבר יש תיקייה",
  BULK_INFO: (folders: number, sure: number) =>
    `נמצאו ${folders} תיקיות פנויות. ${sure} התאמות בטוחות סומנו מראש. עוברים, מתקנים ומאשרים. לא נוצרת ולא משתנה שום תיקייה.`,
  BULK_NO_MATCH: "— אין התאמה —",
  BULK_PROJECT: "פרויקט",
  BULK_CUSTOMER: "לקוח",
  BULK_FOLDER: "תיקייה בדרייב",
  BULK_SAVE: "שמירת הקישורים המסומנים",
  BULK_CLOSE: "סגירה",
  BULK_DONE: (linked: number, failed: number) =>
    failed > 0
      ? `קושרו ${linked} תיקיות, ${failed} לא הצליחו (תפוסה או מחוץ לתיקיית החברה)`
      : `קושרו ${linked} תיקיות`,
  BULK_ERROR: "לא הצלחנו לקרוא מהדרייב",
} as const;
