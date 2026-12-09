import { Box } from "@mui/material";
import Chip from "../../../components/Chip/Chip";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import { planStageIndex } from "../../../utilities/plan-stage.utility";
import { PLAN_STAGES } from "../../../constants/engineering-drawing.constant";

interface IPlanStepperProps {
  status: string;
}

/** The prototype's five-stage plan stepper: finished stages are plain, the current one is highlighted. */
const PlanStepper = ({ status }: IPlanStepperProps) => {
  const current = planStageIndex(status);

  return (
    <Box
      component="ol"
      aria-label="שלבי התוכנית"
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: "6px",
        listStyle: "none",
        margin: 0,
        padding: 0,
      }}
    >
      {PLAN_STAGES.map((stage, index) => (
        <Box component="li" key={stage.label} aria-current={index === current ? "step" : undefined}>
          <Chip
            label={`${index + 1}. ${stage.label}`}
            variant={
              index === current
                ? CHIP_VARIANTS.INFO
                : index < current
                  ? CHIP_VARIANTS.PLAIN
                  : CHIP_VARIANTS.INSET
            }
          />
        </Box>
      ))}
    </Box>
  );
};

export default PlanStepper;
