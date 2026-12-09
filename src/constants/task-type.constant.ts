import { CHIP_VARIANTS } from "./chip.constant";

export const TASK_TYPES = {
  QUOTATION: "quotation",
  PLANNING: "planning",
  GENERAL: "general",
  ORDER: "order",
  BOQ: "boq",
  BILLING: "billing",
} as const;
export type TaskType = (typeof TASK_TYPES)[keyof typeof TASK_TYPES];
export const TASK_TYPE_VALUES = Object.values(TASK_TYPES);
/** Types the picker offers: the prototype hides billing (collection tasks are created per payment stage). */
export const TASK_TYPE_PICK_VALUES = TASK_TYPE_VALUES.filter(type => type !== TASK_TYPES.BILLING);
export const isProtectedTaskType = (type: TaskType): boolean =>
  type === TASK_TYPES.QUOTATION || type === TASK_TYPES.PLANNING;
export type ProtectedTaskType = typeof TASK_TYPES.QUOTATION | typeof TASK_TYPES.PLANNING;
export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  quotation: "הצעת מחיר",
  planning: "תוכנית",
  general: "כללי",
  order: "הזמנה",
  boq: "כתב כמויות",
  billing: "גבייה",
};
export const TASK_TYPE_CHIP_VARIANTS = {
  quotation: CHIP_VARIANTS.INFO,
  planning: CHIP_VARIANTS.INSET,
  general: CHIP_VARIANTS.INSET,
  order: CHIP_VARIANTS.INFO,
  boq: CHIP_VARIANTS.INSET,
  billing: CHIP_VARIANTS.INSET,
} as const;
export const PROJECT_TASK_COPY = {
  TYPE: "סוג משימה",
  PROTECTED_HELP: "משימת תיק קבועה — לעבודה נוספת מחזירים את אותה משימה לבעבודה.",
} as const;
