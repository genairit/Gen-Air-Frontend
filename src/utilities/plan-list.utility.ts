import type { IPlanListEntry } from "../interfaces/plan-list.interface";
import { PLAN_LIST_STATUS_ORDER, PLAN_LIST_TABS } from "../constants/plan-list.constant";

const normalize = (text: string) => text.trim().toLocaleLowerCase("he");
const rank = (status: string) => {
  const index = PLAN_LIST_STATUS_ORDER.indexOf(status as (typeof PLAN_LIST_STATUS_ORDER)[number]);
  return index === -1 ? PLAN_LIST_STATUS_ORDER.length : index;
};

export const isOpenPlan = (plan: IPlanListEntry) => plan.status !== "executing";

export const countForPlanTab = (plans: IPlanListEntry[], tab: string) => {
  if (tab === PLAN_LIST_TABS.ALL) return plans.length;
  if (tab === PLAN_LIST_TABS.OPEN) return plans.filter(isOpenPlan).length;

  return plans.filter(plan => plan.status === tab).length;
};

/** Filters by tab and search, then orders by status and, within a status, the newest first. */
export const filterPlans = (plans: IPlanListEntry[], tab: string, search: string) => {
  const needle = normalize(search);
  const byTab = plans.filter(plan =>
    tab === PLAN_LIST_TABS.ALL
      ? true
      : tab === PLAN_LIST_TABS.OPEN
        ? isOpenPlan(plan)
        : plan.status === tab,
  );
  const bySearch = needle
    ? byTab.filter(plan =>
        normalize(
          `${plan.projectName} ${plan.parentProjectName ?? ""} ${plan.submitterName}`,
        ).includes(needle),
      )
    : byTab;

  return [...bySearch].sort(
    (a, b) =>
      rank(a.status) - rank(b.status) || (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""),
  );
};
