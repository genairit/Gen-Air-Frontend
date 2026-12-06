import { CHIP_VARIANTS } from "./chip.constant";

export const TASK_TYPES = {
  QUOTATION: "quotation",
  PLANNING: "planning",
  GENERAL: "general",
} as const;
export type TaskType = (typeof TASK_TYPES)[keyof typeof TASK_TYPES];
export type ProtectedTaskType = typeof TASK_TYPES.QUOTATION | typeof TASK_TYPES.PLANNING;
export const TASK_TYPE_VALUES = Object.values(TASK_TYPES);
export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  quotation: "הצעת מחיר הזמנה",
  planning: "תכנית",
  general: "כללי",
};
export const TASK_TYPE_CHIP_VARIANTS = {
  quotation: CHIP_VARIANTS.INFO,
  planning: CHIP_VARIANTS.INSET,
  general: CHIP_VARIANTS.INSET,
} as const;
export const PROJECT_TASK_COPY = {
  TYPE: "סוג משימה",
  PROTECTED_HELP: "משימת תיק קבועה — לעבודה נוספת מחזירים את אותה משימה לבעבודה.",
} as const;
