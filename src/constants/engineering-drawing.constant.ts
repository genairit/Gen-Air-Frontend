export const DRAWING_STATUS_LABELS = {
  review: "ממתינה לאישור מנהל",
  ready: "מוכנה לשליחה ללקוח",
  sent: "ממתינה לתשובת לקוח או אדריכל",
  returned: "הוחזרה לתיקון",
  accepted: "אושרה על ידי הלקוח · נדרשת בדיקה סופית",
  complete: "הבדיקה ההנדסית הושלמה",
} as const;
export const DRAWING_ACTION_LABELS = {
  approve: "אישור לשליחה ללקוח",
  return: "החזרה לתיקון",
  send: "תיעוד שליחת התוכנית",
  correct: "תיעוד הערות לתיקון",
  accept: "תיעוד אישור הלקוח",
  complete: "סיום בדיקה הנדסית",
} as const;
export const DRAWING_TABS = [
  { id: "review", label: "בדיקה" },
  { id: "plan", label: "תוכנית" },
];
