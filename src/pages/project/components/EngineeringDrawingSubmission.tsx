import { useState } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Button from "../../../components/Button/Button";
import InlineError from "../../../components/InlineError/InlineError";
import SelectField from "../../../components/SelectField/SelectField";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { PROJECT_PLANS_COPY } from "../../../constants/project-plans.constant";
import { useDrawingMutation } from "../../../hooks/queries/engineering-drawing.query";
import { usePlanFolderFilesQuery } from "../../../hooks/queries/plan-folder.query";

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
        title={PROJECT_PLANS_COPY.FILE}
        disabled={save.isPending}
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
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      <Button
        isLoading={save.isPending}
        text={PROJECT_PLANS_COPY.SUBMIT}
        disabled={!fileId || save.isPending}
        onClick={() =>
          save.mutate(
            { submission: { driveFileId: fileId, previousVersion: version } },
            { onSuccess: () => onSubmitted?.() },
          )
        }
      />
    </>
  );
}
