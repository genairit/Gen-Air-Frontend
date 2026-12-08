import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import { WAIT_WHO_CHOICES } from "../../../constants/task.constant";
import type { TaskType } from "../../../constants/task-type.constant";
import { waitWhoNames } from "../../../utilities/user-profile.utility";
import { useFlaggedPeopleQuery } from "../../../hooks/queries/user-profile.query";

interface ITaskWaitPickerProps {
  value: string;
  taskType: TaskType;
  isSentForApproval: boolean;
  onChange: (waitingFor: string) => void;
}

/** Who the task is waiting on; shown in the edit popup while the task waits for an answer. */
const TaskWaitPicker: FC<ITaskWaitPickerProps> = ({
  value,
  taskType,
  onChange,
  isSentForApproval,
}) => {
  const styles = usePageStyles();
  const flagged = useFlaggedPeopleQuery();
  const choices = [...WAIT_WHO_CHOICES, ...waitWhoNames(flagged.data, taskType)];
  return (
    <Box role="group" aria-label="מחכים למי" sx={styles.stack({ gap: "6px" })}>
      <Box component="strong">{isSentForApproval ? "לאישור של מי?" : "מחכים למי?"}</Box>
      <Box sx={styles.row({ gap: "6px" })}>
        {choices.map(who => (
          <Button
            key={who}
            text={who}
            size={BUTTON_SIZES.COMPACT}
            onClick={() => onChange(value === who ? "" : who)}
            variant={value === who ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
          />
        ))}
      </Box>
    </Box>
  );
};

export default TaskWaitPicker;
