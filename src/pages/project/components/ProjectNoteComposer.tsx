import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import Button from "../../../components/Button/Button";
import TextField from "../../../components/TextField/TextField";
import { QUERY_KEYS } from "../../../constants/query-key.constant";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { projectActivityService } from "../../../services/project-activity.service";
import { PROJECT_NOTE_COPY as COPY } from "../../../constants/project-page.constant";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

const acceptAnyText = () => ({ isValid: true, errorText: "" });

const ProjectNoteComposer: FC<{ projectId: string }> = ({ projectId }) => {
  const client = useQueryClient();
  const [text, setText] = useState("");
  const add = useMutation({
    mutationFn: (value: string) => projectActivityService.addNote(projectId, value),
    onSuccess: async () => {
      setText("");
      await client.invalidateQueries({ queryKey: QUERY_KEYS.timeline(projectId) });
    },
  });
  const trimmed = text.trim();

  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <TextField
        compact
        multiline
        value={text}
        title={COPY.LABEL}
        onChange={setText}
        type={FIELD_TYPES.TEXT}
        validator={acceptAnyText}
        maxLength={COPY.MAX_LENGTH}
        placeholder={COPY.PLACEHOLDER}
      />
      <Box>
        <Button
          size="compact"
          text={COPY.ADD}
          onClick={() => add.mutate(trimmed)}
          disabled={trimmed === "" || add.isPending}
        />
      </Box>
      {add.isError && <InlineError message={getApiErrorMessage(add.error) || COPY.ERROR} />}
    </Box>
  );
};

export default ProjectNoteComposer;
