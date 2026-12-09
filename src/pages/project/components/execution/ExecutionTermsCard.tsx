import {
  termsInputOf,
  draftTotalPct,
  stageDraftsOf,
} from "../../../../utilities/project-execution.utility";

import type {
  IProjectExecution,
  IExecutionStageDraft,
} from "../../../../interfaces/project-execution.interface";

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
import TextField from "../../../../components/TextField/TextField";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import InlineError from "../../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { EXECUTION_COPY } from "../../../../constants/project-execution.constant";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { useExecutionTermsMutation } from "../../../../hooks/queries/project-execution.query";

interface IExecutionTermsCardProps {
  projectId: string;
  execution: IProjectExecution;
}

const NO_CHECK = () => ({ isValid: true, errorText: "" });
const FULL = 100;

/** The building's payment stages: name, share of the price and the work items that unlock it. Managers edit them. */
const ExecutionTermsCard: FC<IExecutionTermsCardProps> = ({ projectId, execution }) => {
  const styles = usePageStyles();
  const save = useExecutionTermsMutation(projectId);
  const [drafts, setDrafts] = useState<IExecutionStageDraft[] | null>(null);
  const [confirming, setConfirming] = useState(false);

  const change = (index: number, patch: Partial<IExecutionStageDraft>) => {
    setConfirming(false);
    setDrafts(current =>
      (current ?? []).map((draft, at) => (at === index ? { ...draft, ...patch } : draft)),
    );
  };
  const remove = (index: number) => {
    setConfirming(false);
    setDrafts(current => (current ?? []).filter((_, at) => at !== index));
  };
  const add = () =>
    setDrafts(current => [
      ...(current ?? []),
      { name: EXECUTION_COPY.NEW_STAGE, pct: 0, itemsText: "" },
    ]);
  const submit = () => {
    const input = termsInputOf(drafts ?? []);
    if (input.stages.length === 0) return;
    save.mutate(input, { onSuccess: () => setDrafts(null) });
  };

  const total = draftTotalPct(drafts ?? []);

  return (
    <Card>
      <CardHeader
        title={EXECUTION_COPY.TERMS}
        subtitle={drafts ? EXECUTION_COPY.TERMS_HINT : undefined}
        action={
          execution.canEditTerms && !drafts ? (
            <Button
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_COPY.EDIT_TERMS}
              variant={BUTTON_VARIANTS.SECONDARY}
              onClick={() => setDrafts(stageDraftsOf(execution.stages))}
            />
          ) : undefined
        }
      />
      {!drafts && (
        <Box sx={styles.row({ gap: "8px" })}>
          {execution.stages.map(stage => (
            <Chip key={stage.id} label={`${stage.name} ${stage.pct}% · ${stage.items.length}`} />
          ))}
        </Box>
      )}
      {drafts && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {drafts.map((draft, index) => (
            <Box key={index} sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <Box sx={styles.row({ gap: "8px" })}>
                <TextField
                  maxLength={40}
                  value={draft.name}
                  validator={NO_CHECK}
                  type={FIELD_TYPES.TEXT}
                  title={EXECUTION_COPY.STAGE_NAME}
                  onChange={name => change(index, { name })}
                />
                <TextField
                  validator={NO_CHECK}
                  type={FIELD_TYPES.NUMBER}
                  value={String(draft.pct)}
                  title={EXECUTION_COPY.STAGE_PCT}
                  onChange={value => change(index, { pct: Number(value) || 0 })}
                />
                <Button
                  size={BUTTON_SIZES.COMPACT}
                  onClick={() => remove(index)}
                  variant={BUTTON_VARIANTS.NEUTRAL}
                  text={EXECUTION_COPY.DELETE_STAGE}
                />
              </Box>
              <TextField
                multiline
                minRows={2}
                validator={NO_CHECK}
                type={FIELD_TYPES.TEXT}
                value={draft.itemsText}
                title={EXECUTION_COPY.STAGE_ITEMS}
                onChange={itemsText => change(index, { itemsText })}
              />
            </Box>
          ))}
          <Box sx={styles.row({ gap: "8px" })}>
            <Button
              onClick={add}
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_COPY.ADD_STAGE}
              variant={BUTTON_VARIANTS.SECONDARY}
            />
            <Chip label={`${EXECUTION_COPY.TOTAL} ${total}%`} />
          </Box>
          {confirming && <InlineError message={EXECUTION_COPY.CONFIRM_BODY} />}
          {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
          <Box sx={styles.row({ gap: "8px" })}>
            <Button
              isLoading={save.isPending}
              size={BUTTON_SIZES.COMPACT}
              text={confirming ? EXECUTION_COPY.CONFIRM_SAVE : EXECUTION_COPY.SAVE_TERMS}
              onClick={() => (total !== FULL && !confirming ? setConfirming(true) : submit())}
            />
            <Button
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_COPY.CANCEL}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => {
                setConfirming(false);
                setDrafts(null);
              }}
            />
          </Box>
        </Box>
      )}
    </Card>
  );
};

export default ExecutionTermsCard;
