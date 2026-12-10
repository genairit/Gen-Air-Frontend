import type { ICaseItem } from "../interfaces/engineering-file.interface";

export const isItemOverdue = (item: ICaseItem, today: string): boolean =>
  !item.done && !!item.due && item.due <= today;

/** Open items first, then by due date (undated last); stable within the same group. */
export const sortCaseItems = (items: ICaseItem[]): ICaseItem[] =>
  items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (a.item.done !== b.item.done) return a.item.done ? 1 : -1;
      const left = a.item.due ?? "9999-12-31";
      const right = b.item.due ?? "9999-12-31";
      return left.localeCompare(right) || a.index - b.index;
    })
    .map(({ item }) => item);

export const describeItemMeta = (item: ICaseItem): string =>
  [
    item.stage && item.stage !== "כללי" ? item.stage : "",
    item.due ?? "",
    item.done && item.doneAt ? `בוצע ${item.doneAt}${item.doneBy ? ` · ${item.doneBy}` : ""}` : "",
  ]
    .filter(Boolean)
    .join(" · ");
