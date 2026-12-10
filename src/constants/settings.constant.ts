import { PASSWORD_RULES } from "./password.constant";

export const SETTINGS_COPY = {
  TITLE: "הגדרות מערכת",
  APPEARANCE: "מראה האפליקציה",
  MAIL_TITLE: "שליחת מיילים מהמערכת",
  MAIL_SUBTITLE: "כשהשליחה כבויה אי אפשר לשלוח הצעות מחיר ללקוח במייל.",
  MAIL_ENABLED: "שליחת מיילים פעילה",
  MAIL_ERROR: "השמירה נכשלה. נסו שוב.",
  DRIVE_TITLE: "תיקיות Drive אוטומטיות",
  DRIVE_SUBTITLE:
    "כשהמתג כבוי פרויקט חדש נוצר בלי תיקיות Drive. אפשר ליצור אותן ידנית מכרטיס ה-Drive של הפרויקט.",
  DRIVE_AUTO: "יצירת תיקיות Drive בעת פתיחת פרויקט",
  NEW_PASSWORD: "סיסמה חדשה",
  CURRENT_PASSWORD: "סיסמה נוכחית",
  CURRENT_PASSWORD_INCORRECT: "הסיסמה הנוכחית שגויה",
  CONFIRM_PASSWORD: "אימות סיסמה",
  UPDATE_PASSWORD: "עדכן סיסמה",
  PASSWORD_TITLE: "עדכון סיסמה לחשבונך",
  PASSWORD_SUBTITLE: "שינוי הסיסמה מחייב אימות הסיסמה הנוכחית והתחברות מחדש",
  NEW_PASSWORD_PLACEHOLDER: "הזן סיסמה חדשה",
  NEW_PASSWORD_HINT: `(לפחות ${PASSWORD_RULES.MIN_LENGTH} תווים)`,
  CURRENT_PASSWORD_PLACEHOLDER: "הזן סיסמה נוכחית",
  CONFIRM_PASSWORD_PLACEHOLDER: "חזור על הסיסמה",
} as const;

export const COLOR_MODE_ITEMS = [
  { id: "light", label: "בהיר" },
  { id: "dark", label: "כהה" },
];
