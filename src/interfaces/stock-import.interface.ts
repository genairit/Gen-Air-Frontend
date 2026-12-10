export interface IStockImportRow {
  code: string;
  status: string;
  rowNumber: number;
  reason: string | null;
}

export interface IStockImportResult {
  total: number;
  failed: number;
  dryRun: boolean;
  created: number;
  updated: number;
  removed: number;
  rows: IStockImportRow[];
}
