import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import CheckBox from "../../../components/CheckBox/CheckBox";
import TextField from "../../../components/TextField/TextField";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { PROJECT_PLANS_COPY } from "../../../constants/project-plans.constant";
import { PLAN_DRAWER_COPY } from "../../../constants/engineering-drawing.constant";
import { usePlanFolderFilesQuery } from "../../../hooks/queries/plan-folder.query";
import { useDrawingMutation } from "../../../hooks/queries/engineering-drawing.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

export default function EngineeringDrawingSubmission({
  projectId,
  version,
  onSubmitted,
}: {
  projectId: string;
  version: number;
  onSubmitted?: () => void;
}) {
  const page = usePageStyles();
  const [fileId, setFileId] = useState("");
  const [note, setNote] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const folder = usePlanFolderFilesQuery(projectId);
  const save = useDrawingMutation(projectId);
  const choices = folder.files.map(f => ({ value: f.id, label: f.name }));

  if (folder.isPending) return <LoadingState label={PROJECT_PLANS_COPY.LOADING_FOLDER} />;
  if (folder.error) return <InlineError message={getApiErrorMessage(folder.error)} />;
  if (folder.missing) return <InlineError message={PROJECT_PLANS_COPY.MISSING_FOLDER} />;
  return (
    <>
      <Box component="span" sx={page.caption}>
        {PROJECT_PLANS_COPY.FOLDER_HINT}
      </Box>
      <SelectField
        value={fileId}
        disabled={save.isPending}
        title={PROJECT_PLANS_COPY.FILE}
        ariaLabel={PROJECT_PLANS_COPY.FILE}
        onChange={e => setFileId(e.target.value)}
        items={[
          {
            value: "",
            label: choices.length ? PROJECT_PLANS_COPY.CHOOSE_FILE : PROJECT_PLANS_COPY.NO_FILES,
          },
          ...choices,
        ]}
      />
      <CheckBox
        value={reviewed}
        onChange={setReviewed}
        disabled={save.isPending}
        text={PLAN_DRAWER_COPY.REVIEW_CONFIRM}
      />
      <TextField
        multiline
        value={note}
        maxLength={2000}
        onChange={setNote}
        type={FIELD_TYPES.TEXT}
        title={PLAN_DRAWER_COPY.REVIEW_NOTE}
      />
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      <Button
        isLoading={save.isPending}
        text={PROJECT_PLANS_COPY.SUBMIT}
        disabled={!fileId || !reviewed || save.isPending}
        onClick={() =>
          save.mutate(
            {
              submission: {
                driveFileId: fileId,
                previousVersion: version,
                ...(note.trim() ? { note: note.trim() } : {}),
              },
            },
            { onSuccess: () => onSubmitted?.() },
          )
        }
      />
    </>
  );
}
