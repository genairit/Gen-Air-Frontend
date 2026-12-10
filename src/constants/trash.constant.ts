import type { TrashKindType } from "../interfaces/trash.interface";

export const TRASH_KIND_LABELS: Record<TrashKindType, string> = {
  customer: "לקוח",
  project: "פרויקט",
  quotation: "הצעת מחיר",
  contact: "איש קשר",
  boq: "כתב כמויות",
  task: "משימה",
};

export const TRASH_COPY = {
  KIND: "סוג",
  TITLE: "שם",
  DELETED: "נמחק",
  RESTORE: "שחזור",
  SEARCH_PLACEHOLDER: "חיפוש בסל המחזור",
  EMPTY_TITLE: "סל המחזור ריק",
  EMPTY_DESCRIPTION: "לקוחות, פרויקטים, הצעות ומשימות שנמחקו יופיעו כאן ואפשר לשחזר אותם.",
  NO_MATCH: "לא נמצאו פריטים",
  LOADING: "טוען את סל המחזור…",
  RESTORE_FAILED: "השחזור נכשל",
} as const;

export const TRASH_TABLE_MIN_WIDTH = 600;
