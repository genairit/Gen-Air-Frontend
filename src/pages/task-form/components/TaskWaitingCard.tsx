import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { waitWhoNames } from "../../../utilities/user-profile.utility";
import type { ITaskFormValues } from "../../../interfaces/task.interface";
import { useFlaggedPeopleQuery } from "../../../hooks/queries/user-profile.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import {
  TASK_STATUSES,
  NEW_TASK_WAIT_COPY,
  WAIT_WHO_CHOICES,
} from "../../../constants/task.constant";

interface ITaskWaitingCardProps {
  values: ITaskFormValues;
  onChange: (changes: Partial<ITaskFormValues>) => void;
}

const CHOICES = [
  { value: "", label: NEW_TASK_WAIT_COPY.NONE },
  { value: TASK_STATUSES.WAITING_FOR_RESPONSE, label: NEW_TASK_WAIT_COPY.WAITING },
  { value: TASK_STATUSES.SENT_FOR_APPROVAL, label: NEW_TASK_WAIT_COPY.APPROVAL },
] as const;

/** Create a task that already waits for an answer or approval, and say from whom. */
const TaskWaitingCard: FC<ITaskWaitingCardProps> = ({ values, onChange }) => {
  const styles = usePageStyles();
  const flagged = useFlaggedPeopleQuery();
  const who = values.waitingFor ?? "";
  const choices = [...WAIT_WHO_CHOICES, ...waitWhoNames(flagged.data, values.taskType)];

  return (
    <Card>
      <CardHeader title={NEW_TASK_WAIT_COPY.TITLE} subtitle={NEW_TASK_WAIT_COPY.HINT} />
      <Box sx={styles.row({ gap: "6px" })}>
        {CHOICES.map(choice => (
          <Button
            key={choice.label}
            text={choice.label}
            size={BUTTON_SIZES.COMPACT}
            onClick={() =>
              onChange({ waitingStatus: choice.value, ...(!choice.value && { waitingFor: "" }) })
            }
            variant={
              (values.waitingStatus ?? "") === choice.value
                ? BUTTON_VARIANTS.PRIMARY
                : BUTTON_VARIANTS.NEUTRAL
            }
          />
        ))}
      </Box>
      {values.waitingStatus && (
        <>
          <Box sx={styles.row({ gap: "6px" })}>
            {choices.map(name => (
              <Button
                key={name}
                text={name}
                size={BUTTON_SIZES.COMPACT}
                onClick={() => onChange({ waitingFor: who === name ? "" : name })}
                variant={who === name ? BUTTON_VARIANTS.PRIMARY : BUTTON_VARIANTS.NEUTRAL}
              />
            ))}
          </Box>
          <TextField
            isRequired
            value={who}
            maxLength={200}
            type={FIELD_TYPES.TEXT}
            title={NEW_TASK_WAIT_COPY.WHO}
            onChange={waitingFor => onChange({ waitingFor })}
          />
        </>
      )}
    </Card>
  );
};

export default TaskWaitingCard;
