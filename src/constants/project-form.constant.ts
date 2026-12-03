import { ICON_NAMES, type IconNameType } from "./icon.constant";
import type { IUserQuery } from "../interfaces/api-request.interface";
import { PERMISSIONS, type PermissionType } from "./permission.constant";

export const PROJECT_FORM_MODES = {
  NEW: "new",
  EDIT: "edit",
} as const;

export type ProjectFormModeType = (typeof PROJECT_FORM_MODES)[keyof typeof PROJECT_FORM_MODES];

interface IProjectFormModeCopy {
  title: string;
  deniedTitle: string;
  submitLabel: string;
  detailsTitle: string;
  detailsSubtitle: string;
  submitIcon: IconNameType;
  deniedDescription: string;
}

export const PROJECT_FORM_MODE_COPY: Record<ProjectFormModeType, IProjectFormModeCopy> = {
  new: {
    title: "יצירת תיק חדש",
    submitLabel: "צור תיק",
    detailsTitle: "פרטים כלליים",
    submitIcon: ICON_NAMES.ADD,
    detailsSubtitle: "הכותרת הרשמית המשמשת בכל חישובי ההנדסה וההזמנות",
    deniedTitle: "אין הרשאה ליצירת תיקים",
    deniedDescription: "לחשבון שלך אין הרשאה ליצור תיקים.",
  },
  edit: {
    title: "עריכת תיק",
    submitLabel: "שמור שינויים",
    submitIcon: ICON_NAMES.SAVE,
    detailsTitle: "פרטי התיק וסטטוס",
    detailsSubtitle: "ניהול פרטי הזיהוי ושלב מחזור החיים של התיק",
    deniedTitle: "אין הרשאה לעריכת תיקים",
    deniedDescription: "לחשבון שלך אין הרשאה לערוך תיקים.",
  },
};

export const PROJECT_FORM_MODE_PERMISSIONS: Record<ProjectFormModeType, PermissionType> = {
  new: PERMISSIONS.PROJECTS_CREATE,
  edit: PERMISSIONS.PROJECTS_UPDATE,
};

export const PROJECT_FORM_COPY = {
  CANCEL: "ביטול",
  NOTES_TITLE: "הערות כלליות לבניין",
  NOTES_SUBTITLE: "הערות אלה מוצגות גם בדירות כמידע מהבניין",
  NOTES_LABEL: "הערות כלליות",
  NOTES_PLACEHOLDER: "למשל, הנחיות תמ״א או מידע משותף לכל הדירות",
  DRAFT_RESTORED: "טיוטת התיק שוחזרה",
  DRAFT_NOTICE: "פרטי התיק נשמרים כטיוטה במכשיר זה",
  DISCARD_DRAFT: "מחק טיוטה והתחל מחדש",
  DRAFT_PRIVACY:
    "שם התיק, סוג, שלב, צוות ופרטי הנמכת תקרה נשמרים. פרטי לקוח, כתובת ואיש קשר אינם נשמרים ויש להזינם מחדש בחזרה לטופס.",
  LOADING: "טוען את טופס התיק...",
  PENDING_CODE: "מזהה יוקצה בשמירה",
  NO_ASSIGNEE: "ללא שיבוץ",
  DELETE: "מחק תיק",
  STATUS_LABEL: "סטטוס תיק",
  ASSIGNEE_LABEL: "איש צוות מוקצה",
  TYPE_TITLE: "בחירת סוג תיק",
  ROLES_TITLE: "הקצאת תפקידים וצוות",
  NAME_LABEL: "שם התיק / כותרת הנדסית",
  NAME_HINT: "הכותרת הרשמית בכל חישובי ההנדסה וההזמנות",
  TYPE_SUBTITLE: "בחר את הסיווג המרכזי של התיק לקביעת מפרט הציוד",
  ROLES_SUBTITLE: "הגדרת בעלי תפקידים ראשיים עם הרשאות לוח בקרה מתאימות",
  NOTICE: "כל השינויים ישלחו התראות מיידיות ב-Slack ובאימייל לאנשי הצוות המוקצים.",
} as const;

export const ALL_USERS_QUERY: IUserQuery = { search: "", role: null };
