import { isProjectPhase } from "./project-phase.utility";
import type { IFinanceRow, IFinanceMonth } from "../interfaces/finance.interface";
import { PROJECT_PHASES, type ProjectPhaseType } from "../constants/project-phase.constant";

const TOP_OPEN_BILLS = 7;
const KANBAN_COLUMN_LIMIT = 14;

export const openBills = (row: IFinanceRow) => Math.max(0, row.submitted - row.paid);
export const unbilled = (row: IFinanceRow) => Math.max(0, (row.orderTotal ?? 0) - row.submitted);
export const phaseOf = (row: IFinanceRow): ProjectPhaseType =>
  isProjectPhase(row.phase) ? row.phase : PROJECT_PHASES.NOT_STARTED;

const total = (rows: IFinanceRow[], pick: (row: IFinanceRow) => number) =>
  rows.reduce((sum, row) => sum + pick(row), 0);

export interface IFinanceFigures {
  dueNow: number;
  unbilled: number;
  openBills: number;
  paidToDate: number;
  activeCount: number;
  dueNowCount: number;
  activeOrders: number;
  openBillsCount: number;
}

export const computeFigures = (rows: IFinanceRow[]): IFinanceFigures => {
  const active = rows.filter(row => phaseOf(row) !== PROJECT_PHASES.DONE);
  const withOpenBills = rows.filter(row => openBills(row) > 0);
  const withDueNow = rows.filter(row => (row.dueNow ?? 0) > 0);

  return {
    activeOrders: total(active, row => row.orderTotal ?? 0),
    activeCount: active.length,
    openBills: total(withOpenBills, openBills),
    openBillsCount: withOpenBills.length,
    dueNow: total(withDueNow, row => row.dueNow ?? 0),
    dueNowCount: withDueNow.length,
    unbilled: total(active, unbilled),
    paidToDate: total(rows, row => row.paid),
  };
};

export const topOpenBills = (rows: IFinanceRow[]) =>
  rows
    .filter(row => openBills(row) > 0)
    .sort((a, b) => openBills(b) - openBills(a))
    .slice(0, TOP_OPEN_BILLS);

export interface IPhaseColumn {
  count: number;
  hidden: number;
  cards: IFinanceRow[];
  phase: ProjectPhaseType;
}

const PHASE_ORDER: ProjectPhaseType[] = [
  PROJECT_PHASES.NOT_STARTED,
  PROJECT_PHASES.PLANNING,
  PROJECT_PHASES.EXECUTION,
  PROJECT_PHASES.DONE,
];

/** One column per phase; cards with money due now first, then the biggest open balance. */
export const groupByPhase = (rows: IFinanceRow[]): IPhaseColumn[] =>
  PHASE_ORDER.map(phase => {
    const inPhase = rows
      .filter(row => phaseOf(row) === phase)
      .sort((a, b) => (b.dueNow ?? 0) - (a.dueNow ?? 0) || (b.balance ?? 0) - (a.balance ?? 0));

    return {
      phase,
      count: inPhase.length,
      cards: inPhase.slice(0, KANBAN_COLUMN_LIMIT),
      hidden: Math.max(0, inPhase.length - KANBAN_COLUMN_LIMIT),
    };
  });

export interface IMonthBar {
  month: string;
  label: string;
  submittedRatio: number;
  collectedRatio: number;
}

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("he-IL", { month: "short" }).format(new Date(`${month}-01T12:00:00Z`));

/** Bars scaled to the largest month; a month with no money keeps zero height. */
export const toMonthBars = (months: IFinanceMonth[]): IMonthBar[] => {
  const widest = Math.max(1, ...months.flatMap(item => [item.submitted, item.collected]));
  return months.map(item => ({
    month: item.month,
    label: monthLabel(item.month),
    submittedRatio: item.submitted / widest,
    collectedRatio: item.collected / widest,
  }));
};

export const collectedTotal = (months: IFinanceMonth[]) =>
  months.reduce((sum, item) => sum + item.collected, 0);
