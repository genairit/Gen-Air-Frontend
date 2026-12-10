import {
  MAMAD_OPTIONS,
  PAY_WITH_OPTIONS,
  SPRINKLER_OPTIONS,
  QUESTIONNAIRE_COPY,
  QUESTIONNAIRE_LABELS,
} from "../../../../constants/project-questionnaire.constant";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import CopyFromProject from "./CopyFromProject";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import TextField from "../../../../components/TextField/TextField";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import SelectField from "../../../../components/SelectField/SelectField";
import InlineError from "../../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { cleanAnswers } from "../../../../utilities/project-questionnaire.utility";
import { validateFreeText } from "../../../../utilities/validators/free-text.validator";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import type { IProjectQuestionnaire } from "../../../../interfaces/project-questionnaire.interface";
import { useSaveProjectQuestionnaireMutation } from "../../../../hooks/queries/project-questionnaire.query";

interface IBuildingQuestionnaireCardProps {
  canEdit: boolean;
  projectId: string;
  initial: Partial<IProjectQuestionnaire> | null;
}

const choices = (options: string[]) => [
  { value: "", label: QUESTIONNAIRE_COPY.NOT_ANSWERED },
  ...options.map(option => ({ value: option, label: option })),
];

const BuildingQuestionnaireCard: FC<IBuildingQuestionnaireCardProps> = ({
  projectId,
  canEdit,
  initial,
}) => {
  const styles = usePageStyles();
  const save = useSaveProjectQuestionnaireMutation(projectId);
  const [draft, setDraft] = useState<Partial<IProjectQuestionnaire>>(initial ?? {});
  const set = (key: keyof IProjectQuestionnaire, value: string) =>
    setDraft(current => ({ ...current, [key]: value }));
  const text = (key: keyof IProjectQuestionnaire, multiline = false) => (
    <TextField
      disabled={!canEdit}
      multiline={multiline}
      type={FIELD_TYPES.TEXT}
      value={draft[key] ?? ""}
      validator={validateFreeText}
      title={QUESTIONNAIRE_LABELS[key]}
      onChange={value => set(key, value)}
    />
  );
  const select = (key: keyof IProjectQuestionnaire, options: string[]) => (
    <SelectField
      disabled={!canEdit}
      items={choices(options)}
      value={draft[key] ?? ""}
      title={QUESTIONNAIRE_LABELS[key]}
      ariaLabel={QUESTIONNAIRE_LABELS[key]}
      onChange={event => set(key, event.target.value)}
    />
  );

  return (
    <Card gap="14px">
      <CardHeader title={QUESTIONNAIRE_COPY.TITLE} subtitle={QUESTIONNAIRE_COPY.SUBTITLE} />
      <Box sx={styles.grid({ minColumnWidth: 260, gap: "14px" })}>
        {text("tenantChanges")}
        {text("lightingLowering")}
        {select("mamad", MAMAD_OPTIONS)}
        {text("standardBrand")}
        {select("payWith", PAY_WITH_OPTIONS)}
        {text("payHow")}
        {select("sprinklers", SPRINKLER_OPTIONS)}
        {text("coordinatorName")}
        <TextField
          isLtr
          disabled={!canEdit}
          type={FIELD_TYPES.TEXT}
          validator={validateFreeText}
          value={draft.coordinatorPhone ?? ""}
          title={QUESTIONNAIRE_LABELS.coordinatorPhone}
          onChange={value => set("coordinatorPhone", value)}
        />
      </Box>
      {text("special", true)}
      {canEdit && <CopyFromProject projectId={projectId} onCopy={answers => setDraft(answers)} />}
      {canEdit && (
        <Box sx={styles.row({})}>
          <Button
            disabled={save.isPending}
            isLoading={save.isPending}
            text={QUESTIONNAIRE_COPY.SAVE}
            onClick={() => save.mutate(cleanAnswers(draft))}
          />
          {save.isSuccess && (
            <Box role="status" component="span">
              {QUESTIONNAIRE_COPY.SAVED}
            </Box>
          )}
        </Box>
      )}
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
    </Card>
  );
};

export default BuildingQuestionnaireCard;
