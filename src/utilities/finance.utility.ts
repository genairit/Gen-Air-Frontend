import type { IFinanceRow } from "../interfaces/finance.interface";

export const COLLECTION_STAGES = {
  EXECUTION: "execution",
  COLLECTION: "collection",
  CLAIM: "claim",
  FINISHED: "finished",
} as const;

export const FINANCE_FILTERS = {
  NOW: "now",
  BALANCE: "balance",
  ...COLLECTION_STAGES,
  ALL: "all",
} as const;
export type FinanceFilterType = (typeof FINANCE_FILTERS)[keyof typeof FINANCE_FILTERS];
export type CollectionStageType = (typeof COLLECTION_STAGES)[keyof typeof COLLECTION_STAGES];

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");
const isStageFilter = (filter: FinanceFilterType): filter is CollectionStageType =>
  (Object.values(COLLECTION_STAGES) as string[]).includes(filter);
const positive = (value: number | null) => (value ?? 0) > 0;

export const filterFinanceRows = (
  rows: IFinanceRow[],
  filter: FinanceFilterType,
  search: string,
  handler = "",
) => {
  const needle = normalize(search);

  return rows.filter(row => {
    if (filter === FINANCE_FILTERS.NOW && !positive(row.dueNow)) return false;
    if (filter === FINANCE_FILTERS.BALANCE && !positive(row.balance)) return false;
    if (isStageFilter(filter) && row.stage !== filter) return false;
    if (handler && row.handler !== handler) return false;

    return !needle || normalize(`${row.projectName} ${row.customerName ?? ""}`).includes(needle);
  });
};

export const sumFinance = (
  rows: IFinanceRow[],
  key: "orderTotal" | "submitted" | "paid" | "balance" | "dueNow",
) => rows.reduce((sum, row) => sum + (row[key] ?? 0), 0);

export const countFinanceFilter = (rows: IFinanceRow[], filter: FinanceFilterType, handler = "") =>
  filterFinanceRows(rows, filter, "", handler).length;

/** Distinct collection handlers across the rows, Hebrew-sorted, for the handler filter. */
export const financeHandlers = (rows: IFinanceRow[]) =>
  [...new Set(rows.flatMap(row => (row.handler ? [row.handler] : [])))].sort((a, b) =>
    a.localeCompare(b, "he"),
  );
