import { ICON_NAMES } from "./icon.constant";

export const PROJECT_TAB_PARAM = "tab";

export const PROJECT_TABS = {
  orders: { id: "orders", label: "הזמנות", icon: ICON_NAMES.INVOICE },
  overview: { id: "overview", label: "סקירה", icon: ICON_NAMES.PROGRESS },
  files: { id: "files", label: "קבצים", icon: ICON_NAMES.FOLDER },
  plans: { id: "plans", label: "תכניות", icon: ICON_NAMES.VIEW },
  apartments: { id: "apartments", label: "דירות", icon: ICON_NAMES.BUILDING },
  progress: { id: "progress", label: "התקדמות", icon: ICON_NAMES.PROGRESS },
  execution: { id: "execution", label: "ביצוע", icon: ICON_NAMES.PROGRESS },
  developerOrder: { id: "developer-order", label: "הזמנת יזם וגבייה", icon: ICON_NAMES.INVOICE },
  quotations: { id: "quotations", label: "הצעות מחיר", icon: ICON_NAMES.QUOTE },
  estimates: { id: "estimates", label: "כתבי כמויות", icon: ICON_NAMES.REPORT },
  boq: { id: "boq", label: "כתב כמויות", icon: ICON_NAMES.DOCUMENT },
  details: { id: "details", label: "פרטים" },
  technical: { id: "technical", label: "נתונים טכניים" },
  people: { id: "people", label: "אנשי קשר וצוות", icon: ICON_NAMES.CONTACTS },
  history: { id: "history", label: "היסטוריה", icon: ICON_NAMES.PENDING },
} as const;

export const PROJECT_FILE_VIEW_PARAM = "fileView";
export const LEGACY_DRAWING_TAB = "drawings";
export const LEGACY_ENGINEERING_TAB = "engineering";

export const PROJECT_FILE_VIEWS = {
  drive: { id: "drive" },
  review: { id: "review" },
} as const;

export type ProjectFileView = keyof typeof PROJECT_FILE_VIEWS;

export const PROJECT_REVIEW_QUERY = {
  [PROJECT_TAB_PARAM]: PROJECT_TABS.files.id,
  [PROJECT_FILE_VIEW_PARAM]: PROJECT_FILE_VIEWS.review.id,
} as const;
