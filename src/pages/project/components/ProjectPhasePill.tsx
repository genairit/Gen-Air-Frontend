import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import type { IApiProject } from "../../../interfaces/api.interface";
import { projectPhase } from "../../../utilities/project-phase.utility";
import { useSetProjectPhaseMutation } from "../../../hooks/mutations/project.mutation";
import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";
import {
  PROJECT_PHASE_OPTIONS,
  PROJECT_PHASE_LABELS,
} from "../../../constants/project-phase.constant";

interface IProjectPhasePillProps {
  canEdit: boolean;
  project: IApiProject;
}

/** The project's phase (טרם התחיל / בתכנון / בביצוע / בוצע); people who can edit pick another one. */
const ProjectPhasePill: FC<IProjectPhasePillProps> = ({ project, canEdit }) => {
  const styles = usePageStyles();
  const [isOpen, setIsOpen] = useState(false);
  const mutation = useSetProjectPhaseMutation();
  const current = projectPhase(project);

  if (!canEdit) {
    return <Box component="span">{PROJECT_PHASE_LABELS[current]}</Box>;
  }

  return (
    <Box sx={styles.row({ gap: "6px" })}>
      <Button
        size={BUTTON_SIZES.COMPACT}
        variant={BUTTON_VARIANTS.NEUTRAL}
        onClick={() => setIsOpen(open => !open)}
        text={`${PROJECT_PHASE_LABELS[current]} ▾`}
        ariaLabel={`שלב הפרויקט: ${PROJECT_PHASE_LABELS[current]}`}
      />
      {isOpen &&
        PROJECT_PHASE_OPTIONS.filter(option => option.id !== current).map(option => (
          <Button
            key={option.id}
            text={option.label}
            size={BUTTON_SIZES.COMPACT}
            disabled={mutation.isPending}
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() =>
              mutation.mutate(
                { projectId: project.id, phase: option.id },
                { onSuccess: () => setIsOpen(false) },
              )
            }
          />
        ))}
    </Box>
  );
};

export default ProjectPhasePill;
