import Decimal from "decimal.js";
import { TIME_UNITS } from "./time.constant";
import { BUTTON_SIZES, BUTTON_SHAPES } from "../components/Button/constants/button.constants";

export const QUOTATION_STATUS = {
  DRAFT: "draft",
  REVIEW: "review",
  APPROVED: "approved",
  CANCELLED: "cancelled",
} as const;
export const QUOTATION_CANCELLATION_KIND = {
  MANUAL: "manual",
  MOVED_TO_ORDER: "moved_to_order",
} as const;
export const QUOTATION_KIND = { QUOTE: "quote", ORDER: "order" } as const;
export type TQuotationKind = (typeof QUOTATION_KIND)[keyof typeof QUOTATION_KIND];
export const QUOTATION_LEAVE_COPY = {
  TITLE: "לפני שיוצאים: מה הסטטוס של ההצעה?",
  TEXT: "ביציאה בוחרים סטטוס. טיוטה תקפוץ למי שבטיפולה בעוד 3 ימים, כדי שלא תיעלם.",
  KEEP: "להשאיר טיוטה",
  SUBMIT: "שליחה לאישור",
  CANCEL: "בוטלה – ביטול ההצעה",
} as const;
export const QUOTATION_ORDER_COPY = {
  BUTTON: "פתיחת הזמנה לביצוע",
  TITLE: "פתיחת הזמנה לביצוע",
  CONFIRM: "פתיחת הזמנה",
  CANCEL: "ביטול",
  BUSY: "פותח הזמנה…",
  TEXT: (number: string): string =>
    `תיפתח הזמנה לביצוע מהצעה ${number}, תישמר כ־PDF בתיקיית "הזמנה לביצוע" בדרייב, ההצעה תעבור ל"בוטלה – עבר להזמנה", ויפתחו משימות תוכנית וגבייה.`,
  BADGE: "הזמנה לביצוע",
} as const;
export const QUOTATION_LIFECYCLE_ACTION = {
  SUBMIT: "submit",
  APPROVE: "approve",
  RETURN: "return",
  REJECT: "reject",
  RESUBMIT: "resubmit",
  CANCEL: "cancel",
  RESTORE: "restore",
} as const;
export type TQuotationLifecycleAction =
  (typeof QUOTATION_LIFECYCLE_ACTION)[keyof typeof QUOTATION_LIFECYCLE_ACTION];
export const QUOTATION_LIFECYCLE_LABELS = {
  [QUOTATION_LIFECYCLE_ACTION.SUBMIT]: "שליחה לבדיקה",
  [QUOTATION_LIFECYCLE_ACTION.APPROVE]: "אישור הצעה",
  [QUOTATION_LIFECYCLE_ACTION.RETURN]: "החזרה לעריכה",
  [QUOTATION_LIFECYCLE_ACTION.REJECT]: "דחייה עם סיבה",
  [QUOTATION_LIFECYCLE_ACTION.RESUBMIT]: "שליחה מחדש לבדיקה",
  [QUOTATION_LIFECYCLE_ACTION.CANCEL]: "ביטול",
  [QUOTATION_LIFECYCLE_ACTION.RESTORE]: "שחזור",
} as const;
export const QUOTATION_CONFIRMATION = {
  RETURN: "return",
  CANCEL: "cancel",
  RESTORE: "restore",
} as const;
export const QUOTATION_COMMAND = {
  TRANSITION: "transition",
  CANCEL: "cancel",
  RESTORE: "restore",
  SALES_AGENT: "sales-agent",
  ACKNOWLEDGE: "acknowledge",
  RELOAD: "reload",
} as const;
export const MAX_QUOTATION_CANCELLATION_REASON_LENGTH = 1000;
export const QUOTATION_SYSTEM = {
  VRF: "VRF",
  MULTI: "MULTI",
  SINGLE: "SINGLE",
  GENERAL: "GEN",
} as const;
export const EQUIPMENT_ROLE = {
  INDOOR: "indoor",
  OUTDOOR: "outdoor",
  UNIT: "unit",
  CONTROL: "control",
  CENTRAL: "central",
  HEADER: "header",
  PIPE: "pipe",
  OTHER: "other",
} as const;
export const CONTROL_KIND = { REMOTE: "remote", THERMOSTAT: "thermostat" } as const;
export const CATALOGUE_STATUS = {
  ACTIVE: "active",
  ARCHIVED: "archived",
  NO_SELL: "nosell",
  CONFLICT: "conflict",
} as const;
export type TQuotationStatus = (typeof QUOTATION_STATUS)[keyof typeof QUOTATION_STATUS];
export type TQuotationRestorableStatus = Exclude<
  TQuotationStatus,
  typeof QUOTATION_STATUS.CANCELLED
>;
export type TQuotationCancellationKind =
  (typeof QUOTATION_CANCELLATION_KIND)[keyof typeof QUOTATION_CANCELLATION_KIND];
export type TQuotationConfirmation =
  (typeof QUOTATION_CONFIRMATION)[keyof typeof QUOTATION_CONFIRMATION];
export type TQuotationCommand = (typeof QUOTATION_COMMAND)[keyof typeof QUOTATION_COMMAND];
export type TQuotationSystem = (typeof QUOTATION_SYSTEM)[keyof typeof QUOTATION_SYSTEM];
export const QUOTATION_STATUS_LABELS = {
  [QUOTATION_STATUS.DRAFT]: "טיוטה",
  [QUOTATION_STATUS.REVIEW]: "ממתינה לאישור",
  [QUOTATION_STATUS.APPROVED]: "אושרה – לשליחה",
  [QUOTATION_STATUS.CANCELLED]: "בוטלה",
} as const;
/** Derived states of the prototype's qStatusLabel that sit on top of the stored status. */
export const QUOTATION_DERIVED_STATUS_LABELS = {
  NEEDS_FIX: "נדרש תיקון",
  SENT: "נשלחה ללקוח",
  ORDER: "הזמנה",
} as const;
export const QUOTATION_SYSTEM_LABELS = {
  VRF: "מערכת VRF",
  MULTI: "מולטי / VRF BOX",
  SINGLE: "סינגלים",
  GEN: "פריטים נוספים",
} as const;
export const QUOTATION_SYSTEM_OPTIONS = Object.values(QUOTATION_SYSTEM).map(value => ({
  value,
  label: QUOTATION_SYSTEM_LABELS[value],
}));
export const QUOTATION_ROLE_OPTIONS = [
  { value: EQUIPMENT_ROLE.INDOOR, label: "יחידה פנימית" },
  { value: EQUIPMENT_ROLE.OUTDOOR, label: "מעבה" },
  { value: EQUIPMENT_ROLE.UNIT, label: "מזגן" },
  { value: EQUIPMENT_ROLE.CONTROL, label: "טרמוסטט / שלט" },
  { value: EQUIPMENT_ROLE.HEADER, label: "חנוכיה" },
  { value: EQUIPMENT_ROLE.PIPE, label: "צנרת" },
  { value: EQUIPMENT_ROLE.OTHER, label: "פריט נוסף" },
];
export const QUOTATION_EQUIPMENT_ROLES = [
  EQUIPMENT_ROLE.INDOOR,
  EQUIPMENT_ROLE.OUTDOOR,
  EQUIPMENT_ROLE.UNIT,
];
export const QUOTATION_TYPES = {
  INDOOR: [
    "לחץ בינוני",
    "לחץ נמוך",
    "לחץ גבוה",
    "נסתר צר / זריקה ישירה",
    "עילי",
    "קסטה",
    "אנכי",
    "אוויר צח",
  ],
  OUTDOOR: ["רגיל (HP)", "מיני VRF", "שיחזור חום (HR)"],
  SINGLE: ["עילי", "מיני מרכזי", "נסתר צר / זריקה ישירה", "נייד"],
};
export const QUOTATION_CIRCUITS = "ABCDEFGHIJ".split("");
export const QUOTATION_ALL_TAB_ID = "all";
export const QUOTATION_QUERY_KEY = ["quotations"] as const;
export const QUOTATION_DETAIL_KEY = (id: string) => ["quotation", id];
export const QUOTATION_CATALOGUE_KEY = "quotation-catalogue";
export const QUOTATION_PROJECTS_KEY = "quotation-projects";
export const QUOTATION_AUTOSAVE_MS = 0.8 * TIME_UNITS.SECOND_MS;
export const QUOTATION_BRANDS = [
  "אלקטרה",
  "תדיראן",
  "טורנדו",
  "סמסונג",
  "LG",
  "דייקין",
  "מיצובישי אלקטריק",
  "מיצובישי HEAVY",
  "טושיבה",
  "הייסנס",
  "אמקור",
  "אוקס",
  "אופיט",
  "פוג'יסטו",
];
export const QUOTATION_DECIMAL = Decimal.clone({ precision: 50, rounding: Decimal.ROUND_HALF_UP });

export const QUOTATION_COUNTS_KEY = [...QUOTATION_QUERY_KEY, "status-counts"] as const;
export const QUOTATION_SALES_AGENTS_KEY = [...QUOTATION_QUERY_KEY, "sales-agents"] as const;
export const QUOTATION_DEFAULTS = { CIRCUIT: "A" } as const;

export const QUOTATION_BUTTON_HEIGHT = {
  [BUTTON_SIZES.COMPACT]: { [BUTTON_SHAPES.PILL]: 34, [BUTTON_SHAPES.CIRCLE]: 36 },
  [BUTTON_SIZES.MEDIUM]: { [BUTTON_SHAPES.PILL]: 52, [BUTTON_SHAPES.CIRCLE]: 52 },
  [BUTTON_SIZES.LARGE]: { [BUTTON_SHAPES.PILL]: 52, [BUTTON_SHAPES.CIRCLE]: 52 },
} as const;

export const QUOTATION_PRIMARY_DISABLED_STYLE = {
  "&.Mui-disabled": { color: "#fff", backgroundColor: "#1f7fdb", opacity: 0.45 },
} as const;
export const QUOTATION_ROW_COPY = {
  CUSTOMER: "לקוח",
  NO_PROJECT: "לא מקושרת לתיק",
  GENERAL: "כללי",
} as const;

export const QUOTATION_DETAIL_HEADING_ID = "quotation-detail-heading";

export const QUOTATION_LIFECYCLE_BUTTON_SX = { minHeight: 44 } as const;

export const QUOTATION_LIFECYCLE_COPY = {
  REASON_REQUIRED: "יש להזין סיבה.",
  REASON_TOO_LONG: `הסיבה יכולה להכיל עד ${MAX_QUOTATION_CANCELLATION_REASON_LENGTH} תווים.`,
  RELOAD_REQUIRED:
    "תוצאת הפעולה אינה ודאית. יש לטעון גרסה עדכנית לפני ביצוע פעולה נוספת ולאשר אותה מחדש.",
  FORBIDDEN: "אין הרשאה לביצוע הפעולה. אפשר לסגור את החלון או לטעון את פרטי המסמך מחדש.",
  SOURCE_CHANGED:
    "מצב המסמך השתנה והפעולה אינה זמינה עוד. אפשר לסגור את החלון או לטעון את פרטי המסמך מחדש.",
} as const;

export const QUOTATION_WORKSPACE_TABS = [
  { id: "items", label: "פריטים" },
  { id: "document", label: "מסמך" },
];

export const QUOTATION_LOG_COPY = {
  TITLE: "יומן ההצעה",
  EMPTY: "אין עדיין פעולות ביומן",
  VERSION: "גרסה",
  ACTIONS: {
    submit: "נשלחה לאישור",
    approve: "אושרה",
    return: "הוחזרה לעריכה",
    reject: "הוחזרה לתיקון",
    resubmit: "נשלחה שוב לאישור",
    cancel: "בוטלה",
    restore: "שוחזרה",
  },
} as const;

export const QUOTATION_MORE_COPY = {
  LABEL: "עוד פעולות",
  CLONE: "צור העתק לחברה אחרת",
  ORIGINAL: "ההצעה המקורית",
  ARCHIVE: "העברה לארכיון",
  UNARCHIVE: "החזרה מהארכיון",
  PROJECT_DONE_NOTICE: "הפרויקט הסתיים – ההצעה וההזמנה נעולות לשינוי.",
  ARCHIVED_NOTICE: "ההצעה בארכיון – לקריאה בלבד. אפשר להחזיר אותה לפעילות.",
} as const;

export const QUOTATION_STICKY_COPY = {
  LABEL: "סיכום ההצעה",
  TO_PROJECT: "לפרויקט ‹",
  PRETAX: "לפני מע״מ",
  TOTAL: "כולל מע״מ",
} as const;

export const QUOTATION_DETAILS_COPY = {
  TITLE: "פרטי הצעה",
  OPEN: "הצגה",
  CLOSE: "סגירה",
  NONE: "—",
  PAYMENT: "תנאי תשלום",
  DISCOUNT: "הנחה",
  DEVELOPER: "רווח יזם",
  AGENT: "סוכן",
} as const;

/** Catalogue status of an item marked not for sale; such a line is flagged red until it is replaced or removed. */
export const QUOTATION_NO_SELL = "nosell";
export const QUOTATION_NO_SELL_COPY = "⛔ מוצר לא למכירה – להחליף או למחוק";

/** What the follow-up card asks the quotation page to do on arrival. */
export const QUOTATION_INTENT = { CANCEL: "cancel", ORDER: "order" } as const;
