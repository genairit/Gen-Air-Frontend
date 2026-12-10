import { theme } from "./theme.constants";
import { ICON_NAMES } from "./icon.constant";
import { USER_ROLES } from "./user-role.constant";
import { TASK_TYPES } from "./task-type.constant";
import type { ITaskFormValues } from "../interfaces/task.interface";
import { CHIP_VARIANTS, type ChipVariantType } from "./chip.constant";
import type { IUserQuery } from "../interfaces/api-request.interface";

export const TASK_STATUSES = {
  WAITING_FOR_RESPONSE: "waiting_for_response",
  TO_DO: "to_do",
  IN_PROGRESS: "in_progress",
  SENT_FOR_APPROVAL: "sent_for_approval",
  COMPLETED: "completed",
} as const;

export type TaskStatusType = (typeof TASK_STATUSES)[keyof typeof TASK_STATUSES];

/** Statuses that wait on somebody outside the task; both carry a "who" and a follow-up date. */
export const isAwaitingAnswer = (status: TaskStatusType): boolean =>
  status === TASK_STATUSES.WAITING_FOR_RESPONSE || status === TASK_STATUSES.SENT_FOR_APPROVAL;

export const NEW_TASK_WAIT_COPY = {
  TITLE: "מצב התחלתי",
  NONE: "לביצוע",
  WAITING: "מחכה לתשובה",
  APPROVAL: "נשלחה לאישור",
  WHO: "ממי ממתינים?",
  HINT: "אפשר לפתוח משימה שכבר ממתינה לתשובה או לאישור. מעקב נקבע אוטומטית לעוד 3 ימים.",
} as const;

export const WAIT_WHO_CHOICES = ["לקוח", "אדריכל", "יזם", "יועץ"] as const;

export const TASK_STATUS_VALUES: TaskStatusType[] = Object.values(TASK_STATUSES);

export const TASK_STATUS_LABELS: Record<TaskStatusType, string> = {
  waiting_for_response: "מחכה לתשובה",
  to_do: "לביצוע",
  in_progress: "בעבודה",
  sent_for_approval: "נשלחה לאישור",
  completed: "הושלם",
};

export const TASK_STATUS_DOT_COLORS: Record<TaskStatusType, string> = {
  waiting_for_response: theme.palette.statusGray,
  to_do: theme.palette.charcoal,
  in_progress: theme.palette.primary,
  sent_for_approval: theme.palette.airBlueOutline,
  completed: theme.palette.danger,
};

export const TASK_STATUS_TABS = TASK_STATUS_VALUES.map(status => ({
  id: status,
  label: TASK_STATUS_LABELS[status],
  dotColor: TASK_STATUS_DOT_COLORS[status],
}));

export const TASK_QUEUE_FILTER_LABELS: Partial<Record<TaskStatusType, string>> = {
  waiting_for_response: "ממתין לתשובה",
  sent_for_approval: "דורש אישור",
};

export const TASK_FILTER_IDS = {
  ALL: "all",
  URGENT: "urgent",
} as const;

export const TASK_LINK_KINDS = {
  CUSTOMER: "customer",
  PROJECT: "project",
} as const;

export type TaskLinkKindType = (typeof TASK_LINK_KINDS)[keyof typeof TASK_LINK_KINDS];

export const TASK_LINK_KIND_LABELS: Record<TaskLinkKindType, string> = {
  customer: "לקוח",
  project: "תיק",
};

export const TASK_LINK_CHIP_VARIANTS: Record<TaskLinkKindType, ChipVariantType> = {
  customer: CHIP_VARIANTS.INFO,
  project: CHIP_VARIANTS.INSET,
};

export const POOL_ASSIGNEE_ID = "__pool";

export const TASK_SCROLL_ROOT_MARGIN = "200px";

export const EMPTY_TASK_FORM: ITaskFormValues = {
  taskType: TASK_TYPES.GENERAL,
  title: "",
  dueDate: "",
  isUrgent: false,
  description: "",
  projectId: null,
  assigneeOptionId: POOL_ASSIGNEE_ID,
};

export const TASK_TYPE_FILTER_COPY = {
  LABEL: "סוג משימה",
  ALL: "כל הסוגים",
} as const;

export const TASKS_PAGE_COPY = {
  GROUP_BY_CASE: "קיבוץ לתיקים",
  UNGROUP: "תצוגת רשימה",
  QUICK_EDIT: "עריכה מהירה",
  SEARCH_LABEL: "חיפוש משימות",
  FILTER_LABEL: "סינון משימות",
  TITLE: "המשימות שלי",
  ALL: "הכל",
  URGENT: "דחופות",
  SEARCH_PLACEHOLDER: "חיפוש במשימות שלי לפי משימה, תיק או לקוח...",
  NO_RESULTS: "לא נמצאו משימות שמתאימות לסינון",
  LOADING: "טוען משימות...",
  LOADING_MORE: "טוען עוד משימות...",
  ORDER_NOTE: "דחופות מוצגות ראשונות, אחר כך לפי תאריך יעד",
  CLAIM: "משוך אליי",
  POOL: "מאגר פתוח",
  UNAVAILABLE_ASSIGNEE: "האחראי הנוכחי אינו זמין לשיוך מחדש",
  URGENT_CHIP: "דחופה",
  OVERDUE: "באיחור",
  DUE_PREFIX: "עד",
  NO_DUE: "ללא תאריך יעד",
} as const;

export const TASK_TABLE_HEADERS = {
  TASK: "משימה",
  ASSIGNEE: "אחראי",
  DUE: "תאריך יעד",
  URGENCY: "דחיפות",
} as const;

export const TASK_PAGE_COPY = {
  EDIT: "עריכת משימה",
  LOADING: "טוען את המשימה...",
  NOT_FOUND_TITLE: "המשימה לא נמצאה",
  BACK_TO_TASKS: "חזרה למשימות",
  STATUS_TITLE: "סטטוס",
  STATUS_HINT: "עדכון סטטוס זמין לבעלי ההרשאה המתאימה",
  URGENT_TITLE: "משימה דחופה",
  REGULAR_TITLE: "משימה רגילה",
  REGULAR_TEXT: "ללא התראה. רק מנהל יכול לסמן משימה כדחופה.",
  MARK_URGENT: "סמן כדחופה…",
  CLEAR_URGENT: "הסר דחיפות…",
  URGENCY_MANAGERS_ONLY: "אין לך הרשאה לשנות דחיפות",
  DETAILS_TITLE: "פרטי המשימה",
  DETAILS_SUBTITLE: "שיוך, תאריך יעד ותיאור",
  LINKED_TO: "משויכת ל",
  PROJECT_CUSTOMER: "לקוח התיק · מידע בלבד",
  ASSIGNEE: "אחראי",
  DUE_DATE: "תאריך יעד",
  DESCRIPTION: "תיאור",
  MANAGERS_ONLY: "נדרשת הרשאה",
  SAVED: "השינויים נשמרו",
} as const;

export const NEW_TASK_COPY = {
  TITLE: "משימה חדשה",
  TASK_TYPE: "סוג משימה",
  EXISTING_TYPE: "כבר קיימת משימה מסוג זה בתיק או בדירה שנבחרו.",
  PROTECTED_LOOKUP_FAILED: "לא הצלחנו לבדוק אם כבר קיימת משימה מסוג זה. נסה שוב.",
  CHECKING_EXISTING: "בודק משימות קיימות...",
  OPEN_EXISTING: "פתח את המשימה הקיימת",
  RETRY: "נסה שוב",
  ASSIGNEE: "אחראי",
  CHOOSE_ASSIGNEE: "בחר...",
  APARTMENT_ENGINEER: "העובד ההנדסי של הדירה",
  OTHER_APARTMENT_ENGINEER: "אחראי המשימה · שונה מהעובד ההנדסי של הדירה",
  POOL_OPTION: "מאגר פתוח — כל עובד הנדסי יכול למשוך",
  POOL_HINT: 'המשימה תופיע לכל העובדים ההנדסיים עם "משוך אליי"',
  TASK_TITLE: "כותרת",
  TASK_TITLE_PLACEHOLDER: "לדוגמה: תיאום ביקור באתר",
  DUE_DATE: "תאריך יעד (לא חובה)",
  TASK_DESCRIPTION: "תיאור",
  TASK_DESCRIPTION_PLACEHOLDER: "פרט מה צריך לעשות, מה כבר ידוע ומה מצופה כתוצאה",
  URGENCY_TITLE: "דחיפות",
  REGULAR: "רגילה",
  REGULAR_SUB: "ללא התראה",
  URGENT: "דחופה",
  URGENT_SUB: "שולחת התראת Push מיידית",
  CANCEL: "ביטול",
  EDIT_TITLE: TASK_PAGE_COPY.EDIT,
  SAVE_EDIT: "שמירת שינויים",
  MISSING_PROJECT: "חסר תיק למשימה",
  SAVING: "שומר משימה…",
  SAVE: "שמור משימה",
  URGENCY_UNCONFIRMED: "המשימה נוצרה. לא התקבל אישור לסימון הדחיפות.",
  RETRY_URGENCY: "נסה שוב לסמן כדחופה",
  BACK_TO_PROJECT: "חזרה לתיק",
  SAVE_URGENT: "שמור ושלח התראה",
  REQUIRED: "שדה חובה",
  INVALID_DUE: "יש להזין תאריך יעד תקין",
  PAST_DUE: "תאריך היעד לא יכול להיות בעבר",
} as const;

export const URGENCY_CONFIRM_COPY = {
  SET_TITLE: "לסמן את המשימה כדחופה?",
  CLEAR_TITLE: "להסיר את הדחיפות מהמשימה?",
  CLEAR_BODY: "הסימון יוסר מהמשימה. לא תישלח התראה נוספת, וההתראה שכבר נשלחה לא תבוטל.",
  CONFIRM_SET: "סמן כדחופה",
  CONFIRM_CLEAR: "הסר דחיפות",
  CANCEL: "ביטול",
  PREVIEW_PREFIX: "GENAIR · התראת Push אל",
  PREVIEW_TITLE_PREFIX: "משימה דחופה:",
  ENGINEERING_TEAM: "כל צוות ההנדסה",
  NEW_TASK: "משימה חדשה",
} as const;

export const PROJECT_TASKS_COPY = {
  CREATED: "המשימה נוצרה",
  OPEN_CREATED: "פתיחת המשימה",
  TITLE: "משימות התיק",
  NEW_TASK: "+ משימה",
  CHOOSE_TYPE: "בחר סוג משימה",
  CREATE_TASK: "יצירת משימה",
  ADD_QUOTATION: "משימת הצעת מחיר",
  ADD_PLANNING: "משימת תכנון",
  ADD_GENERAL: "משימה כללית",
  OPEN_EXISTING: "פתח משימה קיימת",
  EXISTING_UNAVAILABLE: "משימה קיימת אינה זמינה",
  MANAGERS_ONLY: "מנהלים בלבד",
  EMPTY: "אין משימות עדיין",
  ARCHIVE: "ארכיון",
  ARCHIVE_COUNT: "משימות שהושלמו",
  EXPAND: "עריכה מהירה",
} as const;

export const URGENCY_CHOICES = [
  {
    isUrgent: false,
    icon: ICON_NAMES.PENDING,
    title: NEW_TASK_COPY.REGULAR,
    subtitle: NEW_TASK_COPY.REGULAR_SUB,
  },
  {
    isUrgent: true,
    icon: ICON_NAMES.URGENT,
    title: NEW_TASK_COPY.URGENT,
    subtitle: NEW_TASK_COPY.URGENT_SUB,
  },
] as const;

export const TASK_HISTORY_PREVIEW_COUNT = 4;

export const TASK_HISTORY_COPY = {
  TITLE: "היסטוריית סטטוס",
  SUBTITLE: "החדש ביותר למעלה · שינויי סטטוס בלבד",
  CREATED_IN: "נוצרה בסטטוס",
  EMPTY_TITLE: "אין היסטוריית סטטוס למשימה הזו",
  EMPTY_DESCRIPTION:
    "המשימה נוצרה לפני שהמערכת התחילה לתעד שינויי סטטוס. שינויים חדשים יופיעו כאן מרגע שהסטטוס יעודכן.",
  PARTIAL_NOTE: "לפני עדכון זה אין תיעוד — המשימה נוצרה לפני תחילת ההיסטוריה",
  SHOW_LESS: "הצג פחות",
  LOADING: "טוען היסטוריה...",
} as const;

export const TASK_STATUS_MUTATION_KEY = ["task-status-update"] as const;

export const TASK_ASSIGNEES_QUERY: IUserQuery = { search: "", role: USER_ROLES.ENGINEER };
