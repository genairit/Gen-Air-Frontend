import { formatMoney } from "./project-billing.utility";

export interface IPaidMeter {
  title: string;
  caption: string;
  percent: number;
}

/** Prototype meter: paid so far against the order total (null when the building has no order). */
export const toPaidMeter = (project: {
  orderTotal?: number | null;
  paidTotal?: number | null;
}): IPaidMeter | null => {
  const total = project.orderTotal;
  if (typeof total !== "number" || !Number.isFinite(total) || total <= 0) return null;
  const paid = Math.max(0, project.paidTotal ?? 0);
  const percent = Math.min(100, Math.round((paid / total) * 100));

  return {
    percent,
    caption: `${formatMoney(paid)} מתוך ${formatMoney(total)}`,
    title: `שולם ${percent}% מסכום ההזמנה`,
  };
};
