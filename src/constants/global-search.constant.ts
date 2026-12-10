export const GLOBAL_SEARCH_MIN_CHARS = 2;
export const GLOBAL_SEARCH_DEBOUNCE_MS = 120;
export const GLOBAL_SEARCH_MAX_RESULTS = 30;
export const GLOBAL_SEARCH_PER_GROUP = 6;
export const GLOBAL_SEARCH_SHORTCUT_KEY = "/";

export const GLOBAL_SEARCH_GROUPS = {
  CUSTOMERS: "customers",
  CONTACTS: "contacts",
  PROJECTS: "projects",
  APARTMENTS: "apartments",
  QUOTATIONS: "quotations",
  CATALOGUE: "catalogue",
} as const;

export type TGlobalSearchGroup = (typeof GLOBAL_SEARCH_GROUPS)[keyof typeof GLOBAL_SEARCH_GROUPS];

export const GLOBAL_SEARCH_GROUP_ORDER: TGlobalSearchGroup[] = [
  GLOBAL_SEARCH_GROUPS.CUSTOMERS,
  GLOBAL_SEARCH_GROUPS.CONTACTS,
  GLOBAL_SEARCH_GROUPS.PROJECTS,
  GLOBAL_SEARCH_GROUPS.APARTMENTS,
  GLOBAL_SEARCH_GROUPS.QUOTATIONS,
  GLOBAL_SEARCH_GROUPS.CATALOGUE,
];

export const GLOBAL_SEARCH_GROUP_LABELS: Record<TGlobalSearchGroup, string> = {
  customers: "לקוחות",
  contacts: "אנשי קשר",
  projects: "פרויקטים",
  apartments: "דירות",
  quotations: "הצעות",
  catalogue: "מק״טים",
};

export const GLOBAL_SEARCH_TEXT = {
  placeholder: "חיפוש (/)",
  empty: "לא נמצא. נסי שם, טלפון, כתובת, מספר הצעה או מק״ט",
  loading: "מחפשת…",
} as const;
