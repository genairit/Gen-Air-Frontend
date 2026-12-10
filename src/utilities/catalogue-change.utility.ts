import {
  CATALOGUE_CHANGE_COPY,
  CATALOGUE_FIELD_LABELS,
} from "../constants/catalogue-change.constant";

import type { ICatalogueChangeEntry } from "../interfaces/catalogue-change.interface";

const EMPTY_VALUE = "—";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const showValue = (value: unknown): string => {
  if (value === null || value === undefined || value === "") return EMPTY_VALUE;
  if (typeof value === "boolean") return value ? "כן" : "לא";
  if (Array.isArray(value)) return value.join(", ") || EMPTY_VALUE;
  return String(value);
};

/** One readable line per edit: "מחיר: 1000 ← 1200, לא למכירה: לא ← כן"; a new item is just announced. */
export const describeCatalogueChange = (entry: ICatalogueChangeEntry): string => {
  if (entry.action === "create") return CATALOGUE_CHANGE_COPY.CREATED;
  return Object.entries(entry.changes as Record<string, unknown>)
    .map(([field, change]) => {
      const label = CATALOGUE_FIELD_LABELS[field] ?? field;
      if (!isRecord(change)) return `${label}: ${showValue(change)}`;
      return `${label}: ${showValue(change.from)} ← ${showValue(change.to)}`;
    })
    .join(", ");
};
