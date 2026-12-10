import { useState } from "react";
import { Box } from "@mui/material";
import Chip from "../../../components/Chip/Chip";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { usePlanActions } from "../../../hooks/queries/engineering-drawing.query";
import { PLAN_DRAWER_COPY } from "../../../constants/engineering-drawing.constant";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import type { IEngineeringDrawing } from "../../../interfaces/engineering-drawing.interface";

interface IPlanChecklistCardProps {
  projectId: string;
  editable: boolean;
  drawing: IEngineeringDrawing;
}

/** The engineering checklist: ticks are saved on the plan as they are made, and "mark all" saves them in one step. */
const PlanChecklistCard = ({ drawing, projectId, editable }: IPlanChecklistCardProps) => {
  const { saveChecks } = usePlanActions(projectId);
  const [draft, setDraft] = useState<string[] | null>(null);
  const checks = draft ?? drawing.checks;
  const save = (next: string[]) => {
    setDraft(next);
    saveChecks.mutate({ id: drawing.id, checks: next }, { onSettled: () => setDraft(null) });
  };
  const done = drawing.checklist.filter(item => checks.includes(item)).length;
  const all = done === drawing.checklist.length;

  return (
    <Box open={editable} component="details">
      <Box component="summary" sx={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <Box component="b">{PLAN_DRAWER_COPY.CHECKLIST}</Box>
        <Chip
          label={`${done}/${drawing.checklist.length}`}
          variant={all ? CHIP_VARIANTS.INFO : CHIP_VARIANTS.INSET}
        />
      </Box>
      {drawing.checklist.map(item => (
        <CheckBox
          key={item}
          text={item}
          value={checks.includes(item)}
          disabled={!editable || saveChecks.isPending}
          onChange={value =>
            save(value ? [...checks, item] : checks.filter(existing => existing !== item))
          }
        />
      ))}
      {editable && !all && (
        <Button
          disabled={saveChecks.isPending}
          text={PLAN_DRAWER_COPY.CHECK_ALL}
          variant={BUTTON_VARIANTS.NEUTRAL}
          onClick={() => save([...drawing.checklist])}
        />
      )}
      {saveChecks.isError && <InlineError message={getApiErrorMessage(saveChecks.error)} />}
    </Box>
  );
};

export default PlanChecklistCard;
