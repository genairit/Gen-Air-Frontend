export const EXECUTION_MARK_STATES = { DONE: "done", NOT_RELEVANT: "na" } as const;

export type ExecutionMarkStateType =
  (typeof EXECUTION_MARK_STATES)[keyof typeof EXECUTION_MARK_STATES];

export interface IExecutionItem {
  key: string;
  label: string;
}

export interface IExecutionStage {
  id: string;
  pct: number;
  name: string;
  items: IExecutionItem[];
}

/** The same stages and items the backend validates against (prototype EXEC_DEFAULT). */
export const EXECUTION_STAGES: IExecutionStage[] = [
  {
    id: "s1",
    name: "צנרות",
    pct: 10,
    items: [
      { key: "el", label: "חשמל לפי תוכנית" },
      { key: "plumb", label: "אינסטלציה לפי תוכנית" },
      { key: "pout", label: "צנרת חוץ" },
      { key: "pin", label: "צנרת פנים" },
    ],
  },
  {
    id: "s2",
    name: "מאיידים",
    pct: 40,
    items: [
      { key: "evw", label: "מאיידים עילים" },
      { key: "evh", label: "מאיידים נסתרים" },
    ],
  },
  {
    id: "s3",
    name: "מעבים",
    pct: 30,
    items: [
      { key: "th", label: "טרמוסטטים" },
      { key: "fan", label: "מפוחים" },
      { key: "cond", label: "מעבים" },
    ],
  },
  {
    id: "s4",
    name: "גרילים",
    pct: 15,
    items: [
      { key: "box", label: "BOX" },
      { key: "svc", label: "פתחי שירות" },
      { key: "gr", label: "גרילים" },
    ],
  },
  {
    id: "s5",
    name: "הפעלה ומסירה",
    pct: 5,
    items: [
      { key: "run", label: "מוכנות להפעלה" },
      { key: "hand", label: "מסירה + שלטים" },
    ],
  },
];

export const EXECUTION_COPY = {
  TITLE: "ביצוע",
  APARTMENT: "דירה",
  TEAM: "אנשי ביצוע",
  NO_TEAM: "עוד לא הוגדרו – רק מנהלים מסמנים",
  READ_ONLY: "צפייה בלבד",
  EDIT_TEAM: "עריכת צוות",
  SAVE_TEAM: "שמירת צוות",
  ALL_STAGE: "כל השלב",
  EMPTY: "אין דירות לסימון",
  EMPTY_HINT: "דירות שייפתחו בבניין יופיעו כאן לסימון ביצוע",
  HINT: "לחיצה על סעיף מסמנת בוצע, לחיצה נוספת – לא רלוונטי, ושוב – ביטול. הכפתור 'כל השלב' מסמן את כל הסעיפים הפתוחים.",
  DONE: "בוצע",
  NOT_RELEVANT: "לא רלוונטי",
  NOT_MARKED: "לא סומן",
  SAVE_ERROR: "הסימון לא נשמר, נסו שוב",
  LOAD_ERROR: "טבלת הביצוע לא נטענה",
} as const;
