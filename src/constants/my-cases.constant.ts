export const MY_CASE_SECTIONS = {
  URGENT: "urgent",
  MINE: "mine",
  WAITING: "waiting",
} as const;

export type MyCaseSectionType = (typeof MY_CASE_SECTIONS)[keyof typeof MY_CASE_SECTIONS];

export const MY_CASE_SECTION_LABELS: Record<MyCaseSectionType, string> = {
  urgent: "דחופות",
  mine: "לטיפול שלי",
  waiting: "מחכות לתשובה / לאישור",
};

export const MY_CASE_SECTION_ORDER: MyCaseSectionType[] = [
  MY_CASE_SECTIONS.URGENT,
  MY_CASE_SECTIONS.MINE,
  MY_CASE_SECTIONS.WAITING,
];

export const PLAN_QUEUE_COPY = {
  MINE_TITLE: "תוכניות שמחכות לי",
  CHECK_TITLE: "תוכניות לבדיקה ואישור לביצוע",
  VERSION: "גרסה",
} as const;

export const BOQ_QUEUE_COPY = {
  TITLE: "שאלות פתוחות בכתבי כמויות",
  OPEN: "שאלות פתוחות",
} as const;

export const APPROVAL_QUEUE_COPY = {
  TITLE: "הצעות שמחכות לאישור",
  HINT: "ממתינה לאישור",
} as const;

export const FOLLOW_UP_COPY = {
  TITLE: "הצעות למעקב",
  STALE_DRAFT: "טיוטה",
  AWAITING_CUSTOMER: "ממתינה ללקוח",
  STALE_DRAFT_HINT: "לא נערכה 3 ימים",
  AWAITING_HINT: "נשלחה",
  STILL_WAITING: "עדיין מחכה",
  PLAN_WAITING: "תוכנית שמחכה לך",
  PLAN_HINT: "יצאת ממנה בלי לשלוח",
  PLAN_LATER: "עוד 3 ימים",
  TASK_WAITING: "משימה ממתינה לתשובה",
  TASK_WAITING_FOR: "ממתינה ל",
  TASK_SINCE: "מאז",
  KEEP_DRAFT: "להשאיר טיוטה",
  CANCELLED: "בוטלה",
  ORDER: "הזמנה",
  SNOOZE_DAYS: 3,
} as const;

export const MY_CASES_COPY = {
  TITLE: "התיקים שלי",
  ALL_PROJECTS: "כל הפרויקטים",
  NO_PROJECT: "ללא פרויקט",
  ALL_TASKS: "לכל המשימות",
  OPEN_CASE: "פתיחת תיק",
  EMPTY_TITLE: "אין משימות פתוחות",
  EMPTY_DESCRIPTION: "יום טוב! כל המשימות שלך הושלמו.",
  LOAD_ERROR: "טעינת התיקים נכשלה",
  TILE_URGENT: "משימות דחופות",
  TILE_WAITING: "מחכות לתשובה",
  TILE_APPROVAL: "נשלחו לאישור",
  PROJECT_FILTER_LABEL: "סינון לפי פרויקט",
  APARTMENT_FILTER_LABEL: "סינון לפי דירה",
  ALL_APARTMENTS: "כל הדירות",
  WHOLE_PROJECT: "כל הפרויקט",
  CLEAR: "ניקוי",
  TILE_QUOTES_WAITING: "הצעות שמחכות לי",
  TILE_QUOTES_FOLLOW: "הצעות למעקב מול לקוח",
} as const;
