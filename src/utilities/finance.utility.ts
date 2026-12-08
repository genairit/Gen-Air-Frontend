import type { IFinanceRow } from "../interfaces/finance.interface";

export const FINANCE_FILTERS = { NOW: "now", BALANCE: "balance", ALL: "all" } as const;
export type FinanceFilterType = (typeof FINANCE_FILTERS)[keyof typeof FINANCE_FILTERS];

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");
const positive = (value: number | null) => (value ?? 0) > 0;

export const filterFinanceRows = (
  rows: IFinanceRow[],
  filter: FinanceFilterType,
  search: string,
) => {
  const needle = normalize(search);

  return rows.filter(row => {
    if (filter === FINANCE_FILTERS.NOW && !positive(row.dueNow)) return false;
    if (filter === FINANCE_FILTERS.BALANCE && !positive(row.balance)) return false;

    return !needle || normalize(`${row.projectName} ${row.customerName ?? ""}`).includes(needle);
  });
};

export const sumFinance = (
  rows: IFinanceRow[],
  key: "orderTotal" | "submitted" | "paid" | "balance" | "dueNow",
) => rows.reduce((sum, row) => sum + (row[key] ?? 0), 0);

export const countFinanceFilter = (rows: IFinanceRow[], filter: FinanceFilterType) =>
  filterFinanceRows(rows, filter, "").length;
