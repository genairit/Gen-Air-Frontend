export interface IScannedCatalogueMatch {
  id: string;
  sku: string;
  description: string;
  price: string;
  unit: string;
}

export interface IScannedItem {
  isSection: boolean;
  code: string;
  description: string;
  quantity: number;
  unit: string;
  price: number;
  match: IScannedCatalogueMatch | null;
  suggestion: IScannedCatalogueMatch | null;
}

export interface IScannedQuotation {
  company: string;
  number: string;
  date: string;
  project: string;
  discount: string;
  notes: string;
  client: { name: string; phone: string; email: string; address: string };
  items: IScannedItem[];
}

/** What the person decided for one scanned line in the review. */
export interface IScanLineChoice {
  useSuggestion: boolean;
  quantity: string;
  price: string;
}
