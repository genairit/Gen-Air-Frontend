import {
  PLAN_NOW_COPY,
  PLAN_STEP_HINTS,
  DRAWING_STATUS_LABELS,
} from "../../../constants/engineering-drawing.constant";

import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import type { IEngineeringDrawing } from "../../../interfaces/engineering-drawing.interface";

interface IPlanNowCardProps {
  drawing: IEngineeringDrawing;
}

/** The prototype's "עכשיו" card: the current status, what the plan waits for, and the last return note. */
const PlanNowCard = ({ drawing }: IPlanNowCardProps) => {
  const hint = PLAN_STEP_HINTS[drawing.status];
  const returnNote =
    drawing.status === "returned"
      ? [...drawing.events].reverse().find(event => event.status === "returned" && event.note)?.note
      : null;

  return (
    <Card ariaLabel={PLAN_NOW_COPY.NOW}>
      <Box sx={{ display: "flex", gap: "8px", alignItems: "baseline" }}>
        <Box component="span">{PLAN_NOW_COPY.NOW}:</Box>
        <Box component="b">{DRAWING_STATUS_LABELS[drawing.status]}</Box>
      </Box>
      {hint && (
        <Box component="p" sx={{ margin: 0 }}>
          {hint}
        </Box>
      )}
      {returnNote && (
        <Box role="note">
          <Box component="b">{PLAN_NOW_COPY.RETURN_NOTE}:</Box> {returnNote}
        </Box>
      )}
    </Card>
  );
};

export default PlanNowCard;
