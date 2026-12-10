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
  resend: "שליחה חוזרת ללקוח",
  skip_client: "כבר אישרו (בלי שליחה)",
  reject: "הערות לתיקון",
  fixed: "תוקן – לבדיקה חוזרת",
} as const;
export const DRAWING_TABS = [
  { id: "review", label: "בדיקה" },
  { id: "plan", label: "תוכנית" },
];

/** The prototype's "עכשיו" card: what the plan is waiting for in each status (STEP_HINT). */
export const PLAN_STEP_HINTS: Record<keyof typeof PLAN_STATUS_NAMES, string> = {
  planning: "מעלים PDF (ו־DWG) ושולחים ללקוח / לאדריכלית לאישור. כל אחת יכולה לשלוח.",
  review: "העובדת עברה על רשימת הבדיקה. מחכים לאישור מנהל הפרויקט.",
  ready: "המנהל אישר. עכשיו שולחים ללקוח / לאדריכלית לאישור.",
  sent: "מחכים לאישור הלקוח / האדריכלית.",
  accepted: "התוכנית אושרה ע\"י הלקוח. עכשיו ממלאים צ'קליסט ומאשרים לביצוע. כל אחת יכולה לאשר.",
  returned: "מתקנים לפי ההערות ומחזירים לבדיקה.",
  complete: "שולחים לביצוע. חובה DWG + ZIP.",
  executing: "",
};

export const PLAN_NOW_COPY = {
  NOW: "עכשיו",
  RETURN_NOTE: "הערות לתיקון",
} as const;

export const PLAN_FILE_SLOT_LABELS = {
  dwg: "DWG",
  rvt: "Revit",
  pdf: "PDF",
  zip: "ZIP",
} as const;
/** Slots a plan cannot move on without (the prototype's "חסר" chips). */
export const PLAN_REQUIRED_SLOTS = ["dwg", "pdf", "zip"] as const;

export const PLAN_DRAWER_COPY = {
  TITLE: "תוכנית",
  FILES: "קבצים",
  SYNC: "סנכרון מהדרייב",
  SYNCING: "מסנכרן…",
  SYNCED: "מסונכרן עם הדרייב",
  SYNC_FAILED: "לא הצלחתי לקרוא מהדרייב",
  MISSING: "חסר",
  NONE: "אין",
  OLDER_VERSIONS: "גרסאות קודמות",
  FILES_CHANGED: "הקבצים השתנו אחרי שהלקוח אישר. אם השינוי מהותי, לשלוח שוב ללקוח.",
  DRIFT_TITLE: "⚠ שינוי בדרייב אחרי השליחה לביצוע",
  DRIFT_SENT: "נשלח לביצוע",
  DRIFT_HELP: "אם זה עדכון: פותחים גרסה חדשה. אם לא: מחזירים את הקובץ בדרייב.",
  DRIFT_ACK: "בדקתי, לא צריך עדכון",
  CHECKLIST: "צ'קליסט",
  CHECK_ALL: "✓ סימון כל הצ'קליסט",
  HISTORY: "היסטוריה",
  SENDS: "שליחות לביצוע",
  SEND_VERSION: "שליחה",
  SEND_DATE: "תאריך",
  SEND_TO: "נמען",
  SEND_FILES: "קבצים",
  SEND_BY: "שלחה",
  REVIEW_NOTE: "הערה למנהל (לא חובה)",
  REVIEW_CONFIRM: "עברתי על כל הרשימה – הכל תקין בתוכנית",
  REVIEW_DONE: 'אושר ע"י',
  MISSING_FOR_NEXT: "חסר",
  CANCEL: "ביטול תוכנית",
  CANCEL_TITLE: "לבטל את התוכנית?",
  CANCEL_TEXT: "התוכנית תימחק מהרשימה. אפשר לפתוח תוכנית חדשה אחר כך.",
  TO_PROJECT: "לפרויקט",
  LOCKED: "🔒 נעולה",
  EXEC_NOTE: "הערה לביצוע",
  EXEC_RECIPIENT: "נמען הביצוע",
  NEW_VERSION: "עדכון גרסה",
} as const;
