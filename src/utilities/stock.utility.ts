import type { IStockItem } from "../interfaces/stock.interface";

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");

export const filterStock = (items: IStockItem[], search: string) => {
  const needle = normalize(search);
  if (!needle) return items;

  return items.filter(item =>
    normalize(`${item.code} ${item.description} ${item.location}`).includes(needle),
  );
};

/** "12.000" → "12", "2.500" → "2.5"; empty when the count is unknown. */
export const formatStockQuantity = (quantity: string | null) => {
  if (quantity === null || quantity === "") return "";
  const value = Number(quantity);

  return Number.isFinite(value) ? String(value) : quantity;
};

/** The import button is enabled only for a clean preview that has rows. */
export const canConfirmStockImport = (
  result: { dryRun: boolean; failed: number; total: number } | null,
): boolean => result !== null && result.dryRun && result.failed === 0 && result.total > 0;
