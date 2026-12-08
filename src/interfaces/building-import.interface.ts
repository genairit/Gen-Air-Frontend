export type BuildingImportStatus = "ready" | "created" | "error";

export interface IBuildingImportRow {
  name: string;
  rowNumber: number;
  customerName: string;
  reason: string | null;
  customerIsNew: boolean;
  address: string | null;
  projectId: string | null;
  status: BuildingImportStatus;
}

export interface IBuildingImportResult {
  total: number;
  ready: number;
  failed: number;
  dryRun: boolean;
  created: number;
  rows: IBuildingImportRow[];
}
