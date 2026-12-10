import { TASK_TYPES } from "./task-type.constant";

/** The slots of a case, in the prototype's order. */
export const CASE_DRAWER_SLOTS = [
  TASK_TYPES.QUOTATION,
  TASK_TYPES.ORDER,
  TASK_TYPES.PLANNING,
  TASK_TYPES.BOQ,
  TASK_TYPES.BILLING,
  TASK_TYPES.GENERAL,
] as const;

export const CASE_DRAWER_COPY = {
  TITLE: "תיק לקוח",
  CASE_BUTTON: "📁 תיק",
  PEOPLE: "אחראים על התיק",
  HANDLER: "מטפל/ת בתיק",
  BILLING: "אחראי/ת גבייה",
  NO_ONE: "ללא",
  HANDLER_HINT: "החלפת מטפל/ת מעבירה אליו את המשימות הפתוחות של התיק (חוץ מגבייה).",
  OPEN_FILE: "לדף התיק",
  CLOSE: "סגירה",
  NOT_STARTED: "טרם התחיל",
  START: "התחלת עבודה",
  DETAILS: "פירוט וסטטוס",
  QUOTE: "הצעה",
  PLAN: "תוכנית · גרסה",
} as const;
