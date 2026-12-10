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

export const EXECUTION_COPY = {
  EXPORT: "ייצוא לאקסל",
  EXPORT_FILE: "ביצוע",
  EXPORT_ERROR: "ייצוא הקובץ נכשל",
  TITLE: "ביצוע",
  APARTMENT: "דירה",
  TEAM: "אנשי ביצוע",
  NO_TEAM: "עוד לא הוגדרו – רק מנהלים מסמנים",
  READ_ONLY: "צפייה בלבד",
  EDIT_TEAM: "עריכת צוות",
  SAVE_TEAM: "שמירת צוות",
  TERMS: "שלבי ביצוע ותשלום",
  TERMS_HINT:
    "שם השלב, אחוז מהמחיר וסעיפי העבודה (שורה לכל סעיף). סעיף שהטקסט שלו לא השתנה שומר על הסימונים שלו.",
  EDIT_TERMS: "עריכת השלבים",
  SAVE_TERMS: "שמירת השלבים",
  CANCEL: "ביטול",
  ADD_STAGE: "הוספת שלב",
  DELETE_STAGE: "מחיקת שלב",
  STAGE_NAME: "שם השלב",
  STAGE_PCT: "אחוז",
  STAGE_ITEMS: "סעיפים (שורה לכל סעיף)",
  TOTAL: "סה״כ",
  NEW_STAGE: "שלב חדש",
  CONFIRM_TITLE: "הסכום אינו 100%",
  CONFIRM_BODY: "סכום האחוזים אינו 100%. לשמור בכל זאת?",
  CONFIRM_SAVE: "שמירה",
  ALL_STAGE: "כל השלב",
  EMPTY: "אין דירות לסימון",
  EMPTY_HINT: "דירות שייפתחו בבניין יופיעו כאן לסימון ביצוע",
  HINT: "לחיצה על סעיף מסמנת בוצע, לחיצה נוספת – לא רלוונטי, ושוב – ביטול. הכפתור 'כל השלב' מסמן את כל הסעיפים הפתוחים.",
  DONE: "בוצע",
  NOT_RELEVANT: "לא רלוונטי",
  NOT_MARKED: "לא סומן",
  NOTE_COLUMN: "הערות",
  NOTE_ADD: "הוספת הערת ביצוע",
  NOTE_TITLE: "הערות ביצוע",
  NOTE_LABEL: "הערת ביצוע",
  PIPE_LABEL: "מ״א צנרת פנים",
  PIPE_INVALID: "יש להזין מספר",
  SAVE_NOTE: "שמירה",
  HISTORY: "מי סימן ומתי",
  HISTORY_EMPTY: "עוד לא סומן כלום בדירה הזו",
  STAGE_AMOUNT: "₪",
  SAVE_ERROR: "הסימון לא נשמר, נסו שוב",
  LOAD_ERROR: "טבלת הביצוע לא נטענה",
} as const;
