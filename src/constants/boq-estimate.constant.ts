import type {
  TBoqScope,
  IBoqParams,
  TBoqSystem,
  TSmokeKind,
  TBoqLineSource,
} from "../interfaces/boq-estimate.interface";

export const BOQ_SCOPE_LABELS: Record<TBoqScope, string> = {
  ac: "מיזוג בלבד",
  acvent: "מיזוג + אוורור",
  install: "התקנה בלבד",
  smoke: "מיזוג + שחרור עשן",
  smokeonly: "שחרור עשן ואוורור ציבורי בלבד",
  heat: "מיזוג + חימום תת־רצפתי",
  prep: "הכנה בלבד",
};

export const BOQ_SYSTEM_LABELS: Record<TBoqSystem, string> = {
  mc: "מיני מרכזי",
  wa: "עילי / סינגל",
  vrf: "VRF",
  prep: "הכנה בלבד (צנרת)",
};

export const BOQ_SOURCE_LABELS: Record<TBoqLineSource, string> = {
  plan: "מתוכנית",
  auto: "תוספת אוטומטית",
  assume: "הנחה",
  manual: "ידני",
};

export const BOQ_PARAM_LABELS: Record<keyof IBoqParams, string> = {
  ductSpare: "ספייר תעלות פח (%)",
  bendMeters: "מטר נוסף לכל כיפוף",
  divWarn: "סף התראת דיברסיטי",
  divPick: "דיברסיטי לבחירת מעבה חסר",
  divHydro: "סף דיברסיטי עם קיט הידרו",
  floorH: "גובה קומה (מ')",
  heatKitMax: 'שטח מחומם מקסימלי לקיט (מ"ר)',
  heatKitBtu: "קיט הידרו בדיברסיטי (BTU)",
  ventDisc: "הנחה על מפוחים וונטות (%)",
  minMcBtu: "BTU מינימלי למיני מרכזי",
};

export const BOQ_SMOKE_KIND_LABELS: Record<TSmokeKind, string> = {
  raam: "נטו ÷ רווח",
  fan: "(נטו + התקנה 1,200) ÷ רווח",
  fanr: "(נטו + התקנה 750) ÷ רווח",
  offer: "נטו מהצעת ספק ÷ רווח",
  pipe: "חומר × 1.15 ÷ רווח",
  lg: "מחירון LG × 0.125 ÷ רווח",
  hisense: "מחירון Hisense × 0.4 ÷ רווח",
  acp: "מחירון ACP × 0.27 × 1.35 (+500 התקנה ליח')",
  fixed: "מחיר מכירה",
};

export const BOQ_DUCT_OPTIONS = [
  { value: "", label: "ללא תעלה" },
  { value: "mr", label: "מרכזיה (פלנום + שרשורים)" },
  { value: "pm", label: "תעלת פח" },
];

export const BOQ_DEFAULT_SMOKE_MARGIN = 0.7;
export const BOQ_PREVIEW_DELAY_MS = 400;
export const BOQ_EXPORT_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const BOQ_EQUIPMENT_CATEGORY = "ציוד";
export const BOQ_VENT_CATEGORY = "אוורור";

export const BOQ_COPY = {
  TAB_TITLE: "כתבי כמויות",
  NEW: "כתב כמויות חדש",
  NAME: "שם",
  FLOOR: "קומה (לא חובה)",
  BUILDING: "בניין (לא חובה)",
  AREA: 'שטח (מ"ר)',
  SCOPE: "היקף",
  SAVE: "שמירה",
  DELETE: "מחיקה",
  EXPORT: "ייצוא לאקסל",
  PRICES: "מחירי הפרויקט",
  PRICES_HINT: "מחיר שמוגדר כאן גובר על המחירון רק בכתב הכמויות הזה",
  OPEN_PRICE: "מחיר פתוח",
  NO_ESTIMATES: "אין עדיין כתב כמויות בתיק",
  NO_ESTIMATES_HINT: "פתחו כתב חדש כדי לתמחר דירות ואזורים לפי המחירון",
  LOAD_ERROR: "טעינת כתבי הכמויות נכשלה",
  SAVE_ERROR: "שמירת כתב הכמויות נכשלה",
  EXPORT_ERROR: "ייצוא האקסל נכשל",
  PRODUCE_QUOTE: "הפקת הצעה",
  UPDATE_QUOTE: "עדכון ההצעה המקושרת",
  OPEN_QUOTE: "פתיחת ההצעה",
  PRODUCE_HINT: "ההצעה נבנית מהשורות המתומחרות ונשמרת כטיוטה. אפשר להפיק רק כשלכל השורות יש מחיר.",
  DRIVE_ERROR:
    "ההצעה הופקה, אבל שמירת ה־PDF וה־Excel בתיקיית הצעות מחיר בדרייב נכשלה. אפשר לפתוח את ההצעה ולהפיק שוב.",
  PRODUCE_ERROR: "הפקת ההצעה נכשלה. ודאו שלפרויקט יש לקוח ושכל השורות מתומחרות.",
  ADD_TYPE: "הוספת סוג דירה / אזור",
  TOTAL: 'סה"כ לפני מע"מ',
  TYPES_TOTAL: "סה״כ סוגים",
  SMOKE_TOTAL: "שחרור עשן ואוורור ציבורי",
  MISSING: "שורות בלי מחיר",
  DIVERSITY: "דיברסיטי",
  REMOVE_LINE: "הסרה",
  RESTORE: "החזרה",
  SMOKE_TITLE: "שחרור עשן ואוורור ציבורי",
  SMOKE_MARGIN: "מרווח (0.70 = 30% מהמכירה)",
  ADD_ROW: "הוספת שורה",
  MODEL_COUNT: "כמות דירות מסוג זה",
} as const;

export const BOQ_SETTINGS_COPY = {
  TITLE: "מחירון כתב כמויות",
  SUBTITLE: "המחירים שמהם נבנה כתב הכמויות. שינוי כאן משפיע על כל כתב כמויות פתוח.",
  PRICES: "מחירון",
  SMOKE: "פריטי שחרור עשן וציוד",
  PARAMS: "פרמטרים של המנוע",
  SAVE: "שמירה",
  ADD: "הוספת שורה",
  CODE: 'מק"ט',
  DESCRIPTION: "תיאור",
  UNIT: "יחידה",
  PRICE: "מחיר",
  NET: "נטו / מחירון",
  CATEGORY: "קטגוריה",
  GROUP: "קבוצה",
  KIND: "אופן חישוב",
  SAVED: "נשמר",
  ERROR: "שמירה נכשלה",
  LOAD_ERROR: "טעינת המחירון נכשלה",
} as const;

/** The prototype's eight BOQ workflow steps (BOQ_STEPS). */
export const BOQ_STEPS = [
  "פתיחה",
  "אישור להוצאה",
  "פירוק תוכניות",
  "שאלות לבירור",
  "תיקון לפי תשובות",
  "סקיצה לאישור",
  "הצעה ללקוח",
  "נשלח ללקוח",
] as const;

export const BOQ_WORKFLOW_COPY = {
  ANSWERS_APPLIED: "עדכנתי את הכמויות לפי התשובות",
  SKETCH_APPROVE: "אישור סקיצה",
  SKETCH_APPROVED: "הסקיצה אושרה",
  SKETCH_REOPEN: "פתיחת הסקיצה מחדש",
  STEPS_LABEL: "שלבי כתב הכמויות",
  NEXT: "לשלב הבא",
  NOTES: "דגשים",
  SCALE: 'קנ"מ',
  QUESTIONS: "שאלות לבירור",
  QUESTION_PLACEHOLDER: "שאלה חדשה",
  ADD_QUESTION: "הוספת שאלה",
  ANSWER: "תשובה",
  PERMANENT: "כלל קבוע",
  OPEN_QUESTIONS: "שאלות פתוחות",
  NO_QUESTIONS: "אין שאלות",
  SEEN: "מה ראיתי בתוכנית",
  ASSUMED: "מה הנחתי בינתיים",
  OPTIONS: "כפתורי תשובה (עד 3, מופרדים בפסיק)",
  ANSWERED_BY: "נענתה ע״י",
  PERMANENT_ADMIN: "כלל קבוע לכל הפרויקטים (מנהלים בלבד)",
  EDIT: "עריכה",
  DONE_EDIT: "סיום עריכה",
  SEND_FOR_APPROVAL: "שליחה לאישור יוסי / תהילה",
  SKETCH_BY: "הסקיצה אושרה ע״י",
  FROZEN: "מחירון ננעל",
} as const;

export const BOQ_TABS = {
  FILES: "files",
  QUESTIONS: "questions",
  SKETCH: "sketch",
  FULL: "full",
  SMOKE: "smoke",
} as const;

export const BOQ_TAB_LABELS = {
  files: "חומר מהאדריכל",
  questions: "שאלות",
  sketch: "סקיצה",
  full: "כתב מלא",
  smoke: "תמחור סעיפים",
} as const;

export const BOQ_FILES_COPY = {
  TITLE: "חומר מהאדריכל",
  HINT: "כל הקבצים בתיקיית חומר מהאדריכל בדרייב, כולל תתי־תיקיות",
  UPLOAD: "העלאת תוכניות",
  REFRESH: "רענון",
  NO_FOLDER: "לפרויקט אין תיקיית חומר מהאדריכל בדרייב. יוצרים או משייכים תיקייה בדף הפרויקט.",
  EMPTY: "אין קבצים בתיקייה",
  DWG_WARNING: "קובצי DWG לא נקראים. צריך לייצא אותם ל־PDF לאותה תיקייה:",
  PDF: "PDF",
  IMAGE: "תמונה",
  DWG: "DWG",
  OTHER: "קובץ",
  READ_NOTE:
    "קריאת התוכניות ע״י Claude ובניית סוגי הדירות והשאלות מהן עדיין לא מחוברת. את הסוגים והשאלות מזינים ידנית בלשוניות הבאות.",
  LOAD_ERROR: "טעינת הקבצים נכשלה",
  UPLOAD_ERROR: "ההעלאה נכשלה",
} as const;

export const BOQ_SKETCH_COPY = {
  TITLE: "סקיצה לאישור",
  HINT: "2 דירות שונות (עדיף פנטהאוז וטיפוסית)",
  ALL_TYPES: "כל הדירות והטיפוסים",
  IN_SKETCH: "בסקיצה",
  NAME: "דירה / טיפוס",
  BUILDING_FLOOR: "בניין / קומה",
  SYSTEM: "מערכת",
  COUNT: "דירות",
  PER_APARTMENT: "לדירה",
  TOTAL: "סה״כ",
  ADD: "+ דירה",
  DUPLICATE: "שכפול",
  OPEN: "עריכה",
  PICK_TWO: "מסמנים 2 דירות לסקיצה ברשימה למטה",
  NO_TYPES: "עוד אין דירות. מוסיפים ידנית.",
  FULL_LOCKED: "אין כתב מלא לפני אישור סקיצה",
  FULL_LOCKED_HINT: "הסקיצה מאושרת קודם, ורק אחר כך מפיקים הצעה.",
  FULL_TITLE: "כתב מלא",
  DIALOG_TITLE: "סוג דירה",
  CLOSE: "סגירה",
  COPY_SUFFIX: " (עותק)",
} as const;
