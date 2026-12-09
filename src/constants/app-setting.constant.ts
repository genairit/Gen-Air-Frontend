export const APP_SETTING_LIST_KEYS = {
  CANCEL_REASONS: "cancelReasons",
  PLAN_CHECKLIST: "planChecklist",
  UNIT_STATUSES: "unitStatuses",
  NEXT_STEP_CHIPS: "nextStepChips",
  ITEM_STAGES: "itemStages",
} as const;

export type AppSettingListKeyType =
  (typeof APP_SETTING_LIST_KEYS)[keyof typeof APP_SETTING_LIST_KEYS];

export const APP_SETTING_LIST_KEY_VALUES = Object.values(APP_SETTING_LIST_KEYS);

/** Defaults taken verbatim from the prototype (DEFAULT_SETTINGS and the constants it is built from). */
export const APP_SETTING_LIST_DEFAULTS: Record<AppSettingListKeyType, string[]> = {
  cancelReasons: ["עבר להזמנה", "לקח הצעה אחרת", "לא רלוונטי", "יקר ללקוח", "הצעה שגויה"],
  planChecklist: [
    "יחידות מיזוג",
    "מעבה",
    "הנמכות",
    "הנמכה כללית",
    "טרמוסטטים",
    "אוורור מטבח / חדרי רחצה ללא חלון",
    "חשמל + ניקוז",
    "פתח למעבר אוויר חוזר תקין",
    'מעבר צמ"א להתקן ממ"ד',
    "פתחים או הערות מיוחדות",
  ],
  unitStatuses: ["טרם פנינו", "בטיפול", "מאושר – שדרוג", "מאושר – סטנדרט", "לא לוקח מיזוג"],
  nextStepChips: [
    "מחכה ללקוח",
    "מחכה לתוכנית אדריכל",
    "מחכה ליזם",
    "לשלוח ללקוח",
    "לחזור ללקוח",
    "לשלוח גרסה מעודכנת",
    "מחכה לאישור יועץ",
  ],
  itemStages: ["כללי", "הצעת מחיר", "תוכנית", "ביצוע", "הגשת חשבון", "גבייה"],
};

export const APP_SETTING_LIST_LABELS: Record<AppSettingListKeyType, string> = {
  cancelReasons: "סיבות ביטול הצעה",
  planChecklist: "צ'קליסט בדיקת תוכנית",
  unitStatuses: "סטטוסי דירה",
  nextStepChips: "צעדים הבאים במשימה",
  itemStages: "שלבים בפריטי משימה",
};

export const APP_SETTING_LIST_LIMITS = { MAX_ITEMS: 60, MAX_ITEM_LENGTH: 120 } as const;

export const APP_SETTINGS_COPY = {
  TITLE: "רשימות ניתנות לעריכה",
  SUBTITLE: "כל שורה היא פריט ברשימה. השינוי חל מיד לכל המשתמשים.",
  LIST: "רשימה",
  SAVE: "שמירה",
  RESET: "החזרה לברירת המחדל",
  SAVED: "הרשימה נשמרה",
  ERROR: "השמירה נכשלה. נסו שוב.",
  HINT: "שורה לכל פריט. שורות ריקות וכפילויות מוסרות.",
} as const;
