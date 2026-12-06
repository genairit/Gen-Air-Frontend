import type { ChipVariantType } from "./chip.constant";

export const EXECUTION_PLAN_STATUS = {
  DRAFT: "draft",
  PENDING: "pending",
  APPROVED: "approved",
  RETURNED: "returned",
  CANCELLED: "cancelled",
} as const;

export type ExecutionPlanStatusType =
  (typeof EXECUTION_PLAN_STATUS)[keyof typeof EXECUTION_PLAN_STATUS];

export const EXECUTION_PLAN_STATUS_LABELS: Record<ExecutionPlanStatusType, string> = {
  draft: "טיוטה",
  pending: "ממתינה לאישור",
  approved: "תוכנית מאושרת",
  returned: "הוחזרה לתיקון",
  cancelled: "בוטלה",
};

export const EXECUTION_PLAN_STATUS_CHIP: Record<ExecutionPlanStatusType, ChipVariantType> = {
  draft: "plain",
  pending: "info",
  approved: "inset",
  returned: "alert",
  cancelled: "plain",
};

export const formatChecklistProgress = (confirmed: number, total: number) =>
  `${confirmed} מתוך ${total}`;

export const EXECUTION_PLAN_COPY = {
  SUBMIT_ACTION: "הגש תוכנית לביצוע",
  SUBMIT_TITLE: "הגשת תוכנית לביצוע",
  SELECT_QUOTATION: "הצעת מחיר קשורה",
  PLAN_VERSION: "גרסת תוכנית",
  CHECKLIST: "בדיקות הנדסיות",
  SAVE_CHECKLIST: "שמור בדיקות",
  SEND_FOR_REVIEW: "שלח לאישור",
  REVIEW_TITLE: "אישור תוכנית לביצוע",
  APPROVE: "אשר תוכנית לביצוע",
  RETURN: "החזר לתיקון",
  RETURN_COMMENT: "סיבת החזרה לתיקון",
  CANCEL: "בטל הגשה",
  NO_QUOTATIONS: "אין הצעות מחיר מקושרות לתיק או לדירה זו.",
  CHECKLIST_INCOMPLETE: "יש לאשר את כל הבדיקות כדי לשלוח",
  CHECKLIST_EMPTY: "תבנית הבדיקות ריקה",
  READY_TO_SEND: "כל הבדיקות אושרו. אפשר לשלוח לאישור.",
  STEP_DETAILS: "פרטים",
  STEP_CHECKS: "בדיקות הנדסיות",
  STEP_SEND: "שליחה",
  CONTINUE_TO_CHECKS: "המשך לבדיקות",
  CLOSE: "סגור",
  CLOSE_KEEPS_DRAFT: "סגור, הטיוטה נשמרת",
  LOAD_MORE_QUOTATIONS: "טען הצעות נוספות",
  VERSION_PREFIX: "גרסה",
  FILE_MAY_HAVE_CHANGED: "אם הקובץ השתנה מאז ההגשה, נדרשת הגשה חדשה.",
  DRIVE_VERSION_LABEL: "גרסת Drive בהגשה",
  SHOW_CHECKLIST: "הצג בדיקות",
  REVIEWER_NOTE: "הערת המאשר",
  RETURN_COMMENT_HELPER: "נדרשת רק בהחזרה",
  CONFIRM_CANCEL_TEXT: "לבטל את ההגשה? לא ניתן לשחזר.",
  CONFIRM_CANCEL: "אישור ביטול",
  BACK: "חזרה",
  RESUBMIT: "בחר קובץ מעודכן להגשה חוזרת",
  CONFIRMED: "אושר",
  NOT_CONFIRMED: "לא אושר",
  OPEN_IN_DRIVE: "פתח ב-Drive",
  LOADING: "טוען תוכניות לביצוע…",
} as const;
