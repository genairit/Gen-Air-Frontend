import { PLAN_STAGES } from "../constants/engineering-drawing.constant";

/** Index of the stepper stage a plan status belongs to, or -1 for an unknown status. */
export const planStageIndex = (status: string): number =>
  PLAN_STAGES.findIndex(stage => (stage.statuses as readonly string[]).includes(status));
