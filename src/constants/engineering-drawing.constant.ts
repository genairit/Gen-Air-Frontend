/** The prototype's plan statuses (PLAN_STATUSES), keyed by the stored drawing status. */
export const PLAN_STATUS_NAMES = {
  planning: "בתכנון",
  review: "ממתינה לאישור מנהל",
  ready: "אושרה לשליחה ללקוח",
  sent: "נשלחה ללקוח לאישור",
  accepted: "לקוח אישר",
  returned: "הערות לתיקון",
  complete: "מאושרת לביצוע",
  executing: "נשלחה לביצוע",
} as const;
export const DRAWING_STATUS_LABELS = {
  planning: PLAN_STATUS_NAMES.planning,
  review: PLAN_STATUS_NAMES.review,
  ready: PLAN_STATUS_NAMES.ready,
  sent: PLAN_STATUS_NAMES.sent,
  returned: PLAN_STATUS_NAMES.returned,
  accepted: PLAN_STATUS_NAMES.accepted,
  complete: PLAN_STATUS_NAMES.complete,
  executing: PLAN_STATUS_NAMES.executing,
} as const;
/** The prototype's five-stage stepper (PLAN_STAGES) with the plan statuses that belong to each stage. */
export const PLAN_STAGES = [
  { label: "תכנון", statuses: ["planning"] },
  { label: "אישור מנהל", statuses: ["review", "ready"] },
  { label: "אישור לקוח / אדריכלית", statuses: ["sent"] },
  { label: "בדיקה וצ'קליסט", statuses: ["accepted", "returned"] },
  { label: "ביצוע", statuses: ["complete", "executing"] },
] as const;
export const DRAWING_ACTION_LABELS = {
  approve: "אישור לשליחה ללקוח",
  return: "החזרה לתיקון",
  send: "תיעוד שליחת התוכנית",
  correct: "תיעוד הערות לתיקון",
  accept: "תיעוד אישור הלקוח",
  complete: "סיום בדיקה הנדסית",
  execute: "שליחה לביצוע",
} as const;
export const DRAWING_TABS = [
  { id: "review", label: "בדיקה" },
  { id: "plan", label: "תוכנית" },
];
