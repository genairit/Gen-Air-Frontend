import {
  PROJECT_PHASES,
  PROJECT_KIND_GROUPS,
  PROJECT_PHASE_LABELS,
  type ProjectPhaseType,
} from "../constants/project-phase.constant";

export const isProjectPhase = (value: unknown): value is ProjectPhaseType =>
  typeof value === "string" && Object.hasOwn(PROJECT_PHASE_LABELS, value);

/** The phase set by hand, or "not started" while nobody has set one. */
export const projectPhase = (project: { phase?: string | null }): ProjectPhaseType =>
  isProjectPhase(project.phase) ? project.phase : PROJECT_PHASES.NOT_STARTED;

export const projectPhaseLabel = (project: { phase?: string | null }): string =>
  PROJECT_PHASE_LABELS[projectPhase(project)];

/** Group label for a project kind name, or null when the kind is in no group. */
export const projectKindGroup = (kindName: string): string | null =>
  PROJECT_KIND_GROUPS.find(group => (group.kinds as readonly string[]).includes(kindName))?.label ??
  null;
