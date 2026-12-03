import { ICON_NAMES } from "./icon.constant";

export const PROJECT_TAB_PARAM = "tab";

export const PROJECT_TABS = {
  orders: { id: "orders", label: "הזמנות", icon: ICON_NAMES.INVOICE },
  overview: { id: "overview", label: "סקירה", icon: ICON_NAMES.PROGRESS },
  tasks: { id: "tasks", label: "משימות", icon: ICON_NAMES.TASKS },
  files: { id: "files", label: "קבצים", icon: ICON_NAMES.FOLDER },
  apartments: { id: "apartments", label: "דירות", icon: ICON_NAMES.BUILDING },
  quotations: { id: "quotations", label: "הצעות מחיר", icon: ICON_NAMES.QUOTE },
  estimates: { id: "estimates", label: "כתבי כמויות", icon: ICON_NAMES.REPORT },
  purchase: { id: "purchase", label: "כתבי רכש", icon: ICON_NAMES.DOCUMENT },
  details: { id: "details", label: "פרטים" },
  technical: { id: "technical", label: "נתונים טכניים" },
  people: { id: "people", label: "אנשי קשר וצוות", icon: ICON_NAMES.CONTACTS },
  history: { id: "history", label: "היסטוריה", icon: ICON_NAMES.PENDING },
} as const;

export const PROJECT_FILE_VIEW_PARAM = "fileView";
export const LEGACY_DRAWING_TAB = "drawings";
export const LEGACY_ENGINEERING_TAB = "engineering";

export const PROJECT_FILE_VIEWS = {
  drive: { id: "drive", label: "תיקיות ומסמכים" },
  review: { id: "review", label: "בדיקת תוכנית" },
} as const;

export type ProjectFileView = keyof typeof PROJECT_FILE_VIEWS;

export const PROJECT_REVIEW_QUERY = {
  [PROJECT_TAB_PARAM]: PROJECT_TABS.files.id,
  [PROJECT_FILE_VIEW_PARAM]: PROJECT_FILE_VIEWS.review.id,
} as const;
