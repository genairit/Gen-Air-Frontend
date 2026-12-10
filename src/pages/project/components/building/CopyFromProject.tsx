import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import Button from "../../../../components/Button/Button";
import SelectField from "../../../../components/SelectField/SelectField";
import InlineError from "../../../../components/InlineError/InlineError";
import { useProjectsQuery } from "../../../../hooks/queries/project.query";
import { QUESTIONNAIRE_COPY } from "../../../../constants/project-questionnaire.constant";
import { projectQuestionnaireService } from "../../../../services/project-questionnaire.service";
import type { IProjectQuestionnaire } from "../../../../interfaces/project-questionnaire.interface";

interface ICopyFromProjectProps {
  projectId: string;
  onCopy: (answers: Partial<IProjectQuestionnaire>) => void;
}

const ALL_PROJECTS = { search: "", managerId: null, projectTypeId: null };

/** Loads another building's saved answers into the form (the prototype's "copy from project"). */
const CopyFromProject: FC<ICopyFromProjectProps> = ({ projectId, onCopy }) => {
  const styles = usePageStyles();
  const projects = useProjectsQuery(ALL_PROJECTS);
  const [sourceId, setSourceId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const buildings = (projects.data ?? []).filter(
    project => project.parentProjectId === null && project.id !== projectId,
  );

  const copy = async () => {
    setIsBusy(true);
    setMessage(null);
    try {
      const { answers } = await projectQuestionnaireService.get(sourceId);
      if (answers) onCopy(answers);
      else setMessage(QUESTIONNAIRE_COPY.COPY_EMPTY);
    } catch {
      setMessage(QUESTIONNAIRE_COPY.LOAD_ERROR);
    } finally {
      setIsBusy(false);
    }
  };

  if (buildings.length === 0) return null;

  return (
    <Box sx={styles.row({})}>
      <SelectField
        value={sourceId}
        title={QUESTIONNAIRE_COPY.COPY_FROM}
        ariaLabel={QUESTIONNAIRE_COPY.COPY_FROM}
        onChange={event => setSourceId(event.target.value)}
        items={[
          { value: "", label: QUESTIONNAIRE_COPY.COPY_NONE },
          ...buildings.map(project => ({ value: project.id, label: project.name })),
        ]}
      />
      <Button
        onClick={copy}
        isLoading={isBusy}
        disabled={!sourceId || isBusy}
        text={QUESTIONNAIRE_COPY.COPY_BUTTON}
      />
      <Box component="span">{QUESTIONNAIRE_COPY.COPY_HINT}</Box>
      {message && <InlineError message={message} />}
    </Box>
  );
};

export default CopyFromProject;
