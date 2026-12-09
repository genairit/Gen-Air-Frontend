/** The office's standard Drive folder names (prototype FOLDER_STD), in order. */
export const STANDARD_DRIVE_FOLDERS = [
  "תקיות דיירים",
  "חומר מהאדריכל",
  "הצעות מחיר",
  "הזמנה לביצוע",
  "DWG+REVIT",
  "PDF",
  "ZIP",
  "טיוטה",
  "הצעות ספקים",
  "הזמנות רכש",
  "הזמנות רכש ציוד",
  "סכמות",
  "סכמות לאחר ביצוע",
] as const;

export const DRIVE_TEMPLATE_COPY = {
  TITLE: "תיקיות דרייב סטנדרטיות",
  SUBTITLE:
    "התיקיות שנפתחות בדרייב של כל פרויקט חדש. אפשר להשתמש ב-{Project_Name} וב-{Project_ID}.",
  EMPTY: "עדיין לא הוגדרו תיקיות. אפשר להתחיל מהרשימה של המשרד.",
  SEED: "הוספת התיקיות הסטנדרטיות",
  ADD_PLACEHOLDER: "שם תיקייה חדשה",
  ADD: "הוספה",
  ADD_CHILD: "תת־תיקייה",
  RENAME: "שינוי שם",
  DELETE: "מחיקה",
  SAVE: "שמירה",
  CANCEL: "ביטול",
  ERROR: "הפעולה נכשלה. אפשר לנסות שוב.",
} as const;
