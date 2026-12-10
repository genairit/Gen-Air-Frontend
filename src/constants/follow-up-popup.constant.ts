const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/** How often the pop-ups come back (prototype: follow-ups every hour, billing every 10 minutes). */
export const FOLLOW_UP_POPUP_INTERVAL_MS = HOUR_MS;
export const BILLING_POPUP_INTERVAL_MS = 10 * MINUTE_MS;
export const FOLLOW_UP_POPUP_STORAGE_KEY = "genair-follow-up-popup-shown";
export const BILLING_POPUP_STORAGE_KEY = "genair-billing-popup-shown";

export const FOLLOW_UP_POPUP_COPY = {
  TITLE: "הצעות ומשימות למעקב",
  GUIDELINES:
    "טיוטות שלא נגעו בהן 3 ימים, הצעות שנשלחו ללקוח לפני 3 ימים ויותר ומשימות שמחכות לתשובה ותוכניות שיצאת מהן בלי לשלוח. אפשר לבחור פעולה או לסגור – ההתראה תחזור בעוד שעה.",
  CLOSE: "סגירה",
  OPEN: "פתיחה",
  TASK: "משימה",
  PLAN: "תוכנית",
  PLAN_LATER: "עוד 3 ימים",
  BILLING_TITLE: "הזמנה חדשה",
  BILLING_GUIDELINES: "התראה למחלקת הגבייה. פתיחת ההזמנה מסמנת שהגבייה ראתה אותה.",
  BILLING_ALL_SEEN: "סימון שראיתי את כולן",
} as const;
