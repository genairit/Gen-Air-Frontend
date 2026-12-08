export type TPriceRounding = "shekel" | "ten" | "none";

export interface IPriceChangeInput {
  brand?: string;
  percent: number;
  system?: string;
  search?: string;
  category?: string;
  rounding: TPriceRounding;
}

export interface IPriceChangePreview {
  count: number;
  summary: string;
  examples: { sku: string; from: number; to: number }[];
}

export interface IPriceChangeRecord {
  id: string;
  summary: string;
  percent: number;
  canUndo: boolean;
  itemCount: number;
  createdAt: string;
  undoneAt: string | null;
  actorName: string | null;
}
