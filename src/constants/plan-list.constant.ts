import { DRAWING_STATUS_LABELS } from "./engineering-drawing.constant";

export const PLAN_LIST_TABS = { OPEN: "open", ALL: "all" } as const;
export const PLAN_LIST_STATUS_ORDER = [
  "review",
  "ready",
  "sent",
  "returned",
  "accepted",
  "complete",
] as const;

export const PLAN_LIST_TAB_LABELS: Record<string, string> = {
  open: "פתוחות",
  all: "הכל",
  ...DRAWING_STATUS_LABELS,
};

export const PLAN_LIST_COPY = {
  PROJECT: "פרויקט",
  STATUS: "סטטוס",
  VERSION: "גרסה",
  OWNER: "בטיפול",
  UPDATED: "עודכנה",
  SEARCH_PLACEHOLDER: "חיפוש פרויקט או מי בטיפול",
  EMPTY_TITLE: "אין תוכניות",
  EMPTY_DESCRIPTION: "תוכנית נפתחת מתוך פרויקט או דירה",
  NO_MATCH: "לא נמצאו תוכניות",
  LOADING: "טוען תוכניות…",
} as const;

export const PLAN_LIST_TABLE_MIN_WIDTH = 720;
