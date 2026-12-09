export type TBoqScope = "ac" | "acvent" | "install" | "smoke" | "smokeonly" | "heat" | "prep";

export type TBoqSystem = "mc" | "wa" | "vrf" | "prep";

export type TBoqLineSource = "plan" | "auto" | "assume" | "manual";

export type TSmokeKind =
  "raam" | "fan" | "fanr" | "offer" | "pipe" | "lg" | "hisense" | "acp" | "fixed";

export interface IBoqParams {
  floorH: number;
  divWarn: number;
  divPick: number;
  divHydro: number;
  ventDisc: number;
  minMcBtu: number;
  ductSpare: number;
  bendMeters: number;
  heatKitMax: number;
  heatKitBtu: number;
}

export interface IBoqModelMapEntry {
  code: string;
  model: string;
}

export interface IBoqPriceItem {
  code: string;
  unit: string;
  price: number;
  category: string;
  description: string;
}

export interface IBoqSmokeItem {
  net: number;
  code: string;
  unit: string;
  group: string;
  waste: boolean;
  kind: TSmokeKind;
  description: string;
}

export interface IBoqSettings {
  params: IBoqParams;
  prices: IBoqPriceItem[];
  smokeItems: IBoqSmokeItem[];
  modelMap: IBoqModelMapEntry[];
}

export interface IBoqUnit {
  code: string;
  qty?: number;
  room?: string;
  kind?: string;
}

export interface IBoqCode {
  code: string;
  qty?: number;
}

export interface IBoqExtra {
  qty: number;
  code: string;
  how?: string;
  src?: TBoqLineSource;
}

export interface IBoqVentItem {
  qty: number;
  code: string;
  how?: string;
}

export interface IBoqType {
  id: string;
  ga?: number;
  name: string;
  grS?: string;
  grR?: string;
  pipe?: string;
  floor?: string;
  count?: number;
  equip?: string;
  bends?: number;
  mamad?: boolean;
  heated?: number;
  planned?: string;
  ductSegs?: string;
  system: TBoqSystem;
  units?: IBoqUnit[];
  conds?: IBoqCode[];
  removed?: string[];
  extra?: IBoqExtra[];
  vent?: IBoqVentItem[];
  duct?: "mr" | "pm" | "";
}

export interface ISmokeRow {
  qty: number;
  code: string;
  note?: string;
  net?: number | string;
}

export type TBoqProjectPrices = Record<string, number | string>;

export interface IBoqQuestion {
  id: string;
  title: string;
  answer?: string;
  permanent?: boolean;
}

export interface IBoqEstimateData {
  /** Workflow step 1-8 (prototype BOQ_STEPS). */
  step?: number;
  notes?: string;
  types: IBoqType[];
  openPrice?: string[];
  scale?: "1:50" | "1:100";
  questions?: IBoqQuestion[];
  sketch?: { approved: boolean; approvedAt?: string };
  params?: Partial<IBoqParams>;
  projPrices?: TBoqProjectPrices;
  smoke?: { margin?: number; rows?: ISmokeRow[] };
}

export interface IBoqLine {
  qty: number;
  how: string;
  code: string;
  unit: string;
  price: number;
  total: number;
  category: string;
  description: string;
  source: TBoqLineSource;
  priceSource: "project" | "list" | "catalogue" | "missing";
}

export interface IBoqTypeResult {
  id: string;
  ac: number;
  name: string;
  vent: number;
  count: number;
  total: number;
  lines: IBoqLine[];
  diversity: number | null;
}

export interface ISmokeLine {
  qty: number;
  code: string;
  unit: string;
  note: string;
  price: number;
  total: number;
  group: string;
  description: string;
}

export interface IBoqMissing {
  code: string;
  typeName: string;
  description: string;
}

export interface IBoqEstimateResult {
  total: number;
  typesTotal: number;
  smokeTotal: number;
  smoke: ISmokeLine[];
  missing: IBoqMissing[];
  types: IBoqTypeResult[];
}

export interface IBoqEstimate {
  id: string;
  name: string;
  scope: TBoqScope;
  projectId: string;
  updatedAt: string;
  data: IBoqEstimateData;
  quotationId: string | null;
  result: IBoqEstimateResult;
}

export interface IBoqEstimateInput {
  name: string;
  scope: TBoqScope;
  data: IBoqEstimateData;
}

export interface IBoqQuotationResult {
  created: boolean;
  quotationId: string;
  /** Whether the quote PDF and the workbook reached the project's Drive quotations folder. */
  drive: "saved" | "failed";
}

/** One row of the all-projects BOQ list. */
export interface IBoqEstimateListItem {
  id: string;
  name: string;
  scope: TBoqScope;
  step: number;
  total: number;
  projectId: string;
  updatedAt: string;
  openQuestions: number;
  missingPrices: number;
  projectName: string | null;
  ownerName: string | null;
}
