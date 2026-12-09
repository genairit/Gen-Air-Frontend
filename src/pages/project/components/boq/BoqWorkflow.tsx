import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import Chip from "../../../../components/Chip/Chip";
import Button from "../../../../components/Button/Button";
import { CHIP_VARIANTS } from "../../../../constants/chip.constant";
import { BOQ_STEPS, BOQ_WORKFLOW_COPY } from "../../../../constants/boq-estimate.constant";

interface IBoqWorkflowProps {
  step: number;
  disabled: boolean;
  onStep: (step: number) => void;
}

/** The eight prototype steps: done steps are plain, the current one is highlighted; "next" only moves forward. */
const BoqWorkflow: FC<IBoqWorkflowProps> = ({ step, disabled, onStep }) => (
  <Box sx={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
    <Box
      component="ol"
      aria-label={BOQ_WORKFLOW_COPY.STEPS_LABEL}
      sx={{ display: "contents", listStyle: "none", margin: 0, padding: 0 }}
    >
      {BOQ_STEPS.map((label, index) => (
        <Box key={label} component="li" aria-current={index + 1 === step ? "step" : undefined}>
          <Chip
            label={`${index + 1}. ${label}`}
            variant={
              index + 1 === step
                ? CHIP_VARIANTS.INFO
                : index + 1 < step
                  ? CHIP_VARIANTS.PLAIN
                  : CHIP_VARIANTS.INSET
            }
          />
        </Box>
      ))}
    </Box>
    {!disabled && step < BOQ_STEPS.length && (
      <Button
        size={BUTTON_SIZES.COMPACT}
        onClick={() => onStep(step + 1)}
        variant={BUTTON_VARIANTS.SECONDARY}
        text={`${BOQ_WORKFLOW_COPY.NEXT}: ${BOQ_STEPS[step]}`}
      />
    )}
  </Box>
);

export default BoqWorkflow;
