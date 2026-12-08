import type { TPriceRounding } from "../interfaces/catalogue-price-change.interface";

export const PRICE_CHANGE_MAX_PERCENT = 80;

export const PRICE_ROUNDING_ITEMS: { value: TPriceRounding; label: string }[] = [
  { value: "shekel", label: "לשקל שלם" },
  { value: "ten", label: 'ל־10 ש"ח' },
  { value: "none", label: "בלי עיגול (אגורות)" },
];

export const PRICE_CHANGE_COPY = {
  TITLE: "שינוי מחירים לפי סינון",
  SUBTITLE:
    "כל פריט פעיל עם מחיר שמתאים לסינון עולה או יורד באחוז. הצעות שכבר נשלחו לא משתנות, והשינוי האחרון ניתן לביטול.",
  BRAND: "חברה",
  CATEGORY: "קטגוריה",
  SYSTEM: "מערכת",
  SEARCH: "חיפוש",
  ANY: "הכול",
  PERCENT: "אחוז (למשל 5 או -3)",
  ROUNDING: "עיגול",
  PREVIEW: "תצוגה מקדימה",
  APPLY: "עדכון המחירים",
  UNDO: "ביטול השינוי",
  LOG: "יומן שינויי מחירים",
  NO_LOG: "עדיין לא בוצעו שינויים",
  UNDONE: "בוטל",
  NEED_FILTER: "יש לבחור סינון לפני שינוי מחירים",
  BAD_PERCENT: "אחוז לא תקין",
  ERROR: "הפעולה נכשלה",
  APPLIED: "המחירים עודכנו",
  REVERTED: "המחירים הוחזרו",
} as const;
