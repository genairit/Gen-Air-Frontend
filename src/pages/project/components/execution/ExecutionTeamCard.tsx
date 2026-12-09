import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../../components/Button/constants/button.constants";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import Chip from "../../../../components/Chip/Chip";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import { useUsersQuery } from "../../../../hooks/queries/user.query";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import InlineError from "../../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { EXECUTION_COPY } from "../../../../constants/project-execution.constant";
import type { IProjectExecution } from "../../../../interfaces/project-execution.interface";
import { useExecutionTeamMutation } from "../../../../hooks/queries/project-execution.query";

interface IExecutionTeamCardProps {
  projectId: string;
  execution: IProjectExecution;
}

const NO_FILTER = { search: "", role: null };

/** The employees a manager approved to tick execution items; managers choose them from the user list. */
const ExecutionTeamCard: FC<IExecutionTeamCardProps> = ({ projectId, execution }) => {
  const styles = usePageStyles();
  const save = useExecutionTeamMutation(projectId);
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const users = useUsersQuery(NO_FILTER);

  const start = () => {
    setSelected(execution.team.map(member => member.userId));
    setEditing(true);
  };
  const toggle = (userId: string, on: boolean) =>
    setSelected(current => (on ? [...current, userId] : current.filter(id => id !== userId)));

  return (
    <Card>
      <CardHeader
        title={EXECUTION_COPY.TEAM}
        action={
          execution.canEditTeam && !editing ? (
            <Button
              size={BUTTON_SIZES.COMPACT}
              onClick={start}
              text={EXECUTION_COPY.EDIT_TEAM}
              variant={BUTTON_VARIANTS.SECONDARY}
            />
          ) : undefined
        }
      />
      {!editing && (
        <Box sx={styles.row({ gap: "8px" })}>
          {execution.team.length === 0 && <Box component="span">{EXECUTION_COPY.NO_TEAM}</Box>}
          {execution.team.map(member => (
            <Chip key={member.userId} label={member.name} />
          ))}
          {!execution.canMark && <Chip label={EXECUTION_COPY.READ_ONLY} />}
        </Box>
      )}
      {editing && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {(users.data ?? []).map(user => (
            <CheckBox
              key={user.id}
              value={selected.includes(user.id)}
              onChange={on => toggle(user.id, on)}
              text={`${user.firstName} ${user.lastName}`}
            />
          ))}
          {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
          <Button
            isLoading={save.isPending}
            size={BUTTON_SIZES.COMPACT}
            text={EXECUTION_COPY.SAVE_TEAM}
            onClick={() => save.mutate(selected, { onSuccess: () => setEditing(false) })}
          />
        </Box>
      )}
    </Card>
  );
};

export default ExecutionTeamCard;
