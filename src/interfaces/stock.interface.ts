export interface IStockItem {
  id: string;
  code: string;
  description: string;
  /** Decimal as a string; null when the count is unknown. */
  quantity: string | null;
  unit: string;
  location: string;
  notes: string;
}
