export const PROJECT_PHASES = {
  NOT_STARTED: "not_started",
  PLANNING: "planning",
  EXECUTION: "execution",
  DONE: "done",
} as const;

export type ProjectPhaseType = (typeof PROJECT_PHASES)[keyof typeof PROJECT_PHASES];

/** The prototype's PHASES, in order. */
export const PROJECT_PHASE_LABELS: Record<ProjectPhaseType, string> = {
  not_started: "טרם התחיל",
  planning: "בתכנון",
  execution: "בביצוע",
  done: "בוצע",
};

export const PROJECT_PHASE_VALUES = Object.values(PROJECT_PHASES);

export const PROJECT_PHASE_OPTIONS = PROJECT_PHASE_VALUES.map(id => ({
  id,
  label: PROJECT_PHASE_LABELS[id],
}));

/** The prototype's PKIND_GROUPS: project kind names grouped for the projects list chips. */
export const PROJECT_KIND_GROUPS = [
  { label: "בנייה רוויה", kinds: ["בנייה רוויה"] },
  { label: "לקוחות פרטיים", kinds: ["דירה פרטית", "דירת יוקרה"] },
  { label: "ציבורי / מסחרי", kinds: ["מבנה ציבורי / מסחרי"] },
  { label: "פרויקטים", kinds: ["פרויקט"] },
  { label: "מכרזים", kinds: ["מכרז"] },
] as const;
