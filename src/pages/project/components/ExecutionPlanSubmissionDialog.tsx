import {
  EXECUTION_PLAN_COPY,
  formatChecklistProgress,
} from "../../../constants/execution-plan.constant";

import {
  useCreateExecutionPlanMutation,
  useSubmitExecutionPlanMutation,
  useUpdateExecutionPlanChecklistMutation,
} from "../../../hooks/mutations/execution-plan.mutation";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import Chip from "../../../components/Chip/Chip";
import Icon from "../../../components/Icon/Icon";
import ExecutionPlanSteps from "./ExecutionPlanSteps";
import Button from "../../../components/Button/Button";
import { theme } from "../../../constants/theme.constants";
import { ICON_NAMES } from "../../../constants/icon.constant";
import TextField from "../../../components/TextField/TextField";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import ProgressBar from "../../../components/ProgressBar/ProgressBar";
import InlineError from "../../../components/InlineError/InlineError";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import LoadingState from "../../../components/LoadingState/LoadingState";
import GenericPopup from "../../../components/GenericPopup/GenericPopup";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import type { IProjectFile } from "../../../interfaces/project.interface";
import ChecklistItem from "../../../components/ChecklistItem/ChecklistItem";
import { useProjectQuotationsQuery } from "../../../hooks/queries/quotation.query";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IExecutionPlanSubmission } from "../../../interfaces/execution-plan.interface";
import { useExecutionPlanDraftForFileQuery } from "../../../hooks/queries/execution-plan.query";

interface IExecutionPlanSubmissionDialogProps {
  projectId: string;
  file: IProjectFile;
  onClose: () => void;
}

const ExecutionPlanSubmissionDialog: FC<IExecutionPlanSubmissionDialogProps> = ({
  projectId,
  file,
  onClose,
}) => {
  const [quotationId, setQuotationId] = useState("");
  const [planVersion, setPlanVersion] = useState("");
  const [draft, setDraft] = useState<IExecutionPlanSubmission | null>(null);
  const quotationsQuery = useProjectQuotationsQuery(projectId);
  const existingDraft = useExecutionPlanDraftForFileQuery(projectId, file.id);
  const currentDraft = draft ?? existingDraft.data ?? null;
  const create = useCreateExecutionPlanMutation();
  const checklist = useUpdateExecutionPlanChecklistMutation();
  const submit = useSubmitExecutionPlanMutation();
  const quotations = quotationsQuery.data?.pages.flatMap(page => page.items) ?? [];
  const busy = create.isPending || checklist.isPending || submit.isPending;
  const total = currentDraft?.checklist.length ?? 0;
  const confirmedCount = currentDraft?.checklist.filter(item => item.confirmed).length ?? 0;
  const complete = total > 0 && confirmedCount === total;
  const error =
    create.error ?? checklist.error ?? submit.error ?? quotationsQuery.error ?? existingDraft.error;

  const createDraft = () => {
    create.mutate(
      { projectId, quotationId, driveFileId: file.id, planVersion: planVersion.trim() },
      { onSuccess: setDraft },
    );
  };

  const toggleItem = (key: string, confirmed: boolean) => {
    if (!currentDraft) {
      return;
    }
    const confirmedKeys = currentDraft.checklist
      .filter(item => (item.key === key ? confirmed : item.confirmed))
      .map(item => item.key);
    checklist.mutate({ submission: currentDraft, confirmedKeys }, { onSuccess: setDraft });
  };

  const submitDraft = () => {
    if (!currentDraft) {
      return;
    }
    submit.mutate(currentDraft, { onSuccess: onClose });
  };

  const primaryAction = currentDraft ? submitDraft : createDraft;
  const canContinue = currentDraft
    ? complete
    : quotationId.length > 0 && planVersion.trim().length > 0;

  return (
    <GenericPopup
      open
      maxWidth="sm"
      onClose={onClose}
      closeDisabled={busy}
      closeAfterAction={false}
      title={EXECUTION_PLAN_COPY.SUBMIT_TITLE}
      buttons={{
        primary: {
          text: currentDraft
            ? EXECUTION_PLAN_COPY.SEND_FOR_REVIEW
            : EXECUTION_PLAN_COPY.CONTINUE_TO_CHECKS,
          isDisabled: busy || existingDraft.isPending || !canContinue,
          onClick: primaryAction,
        },
        secondary: {
          text: currentDraft ? EXECUTION_PLAN_COPY.CLOSE_KEEPS_DRAFT : EXECUTION_PLAN_COPY.CLOSE,
          onClick: onClose,
        },
      }}
      content={
        <Box sx={{ display: "grid", gap: "16px", paddingBlock: "4px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
            <Icon size={20} name={ICON_NAMES.DOCUMENT} color={theme.palette.primary} />
            <Box
              dir="auto"
              component="span"
              sx={{
                fontSize: 14,
                fontWeight: 600,
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                color: theme.palette.charcoal,
              }}
            >
              {file.name}
            </Box>
          </Box>
          {existingDraft.isPending && <LoadingState label={EXECUTION_PLAN_COPY.LOADING} />}
          {!existingDraft.isPending && (
            <ExecutionPlanSteps
              activeIndex={currentDraft ? 1 : 0}
              doneThrough={complete ? 2 : currentDraft ? 0 : -1}
              labels={[
                EXECUTION_PLAN_COPY.STEP_DETAILS,
                EXECUTION_PLAN_COPY.STEP_CHECKS,
                EXECUTION_PLAN_COPY.STEP_SEND,
              ]}
            />
          )}
          {!currentDraft && !existingDraft.isPending && (
            <>
              {quotationsQuery.isSuccess && quotations.length === 0 && (
                <NoticeBanner title={EXECUTION_PLAN_COPY.NO_QUOTATIONS} />
              )}
              <Autocomplete
                title={EXECUTION_PLAN_COPY.SELECT_QUOTATION}
                value={quotationId || null}
                isAutocomplete={false}
                isLoading={quotationsQuery.isPending}
                items={quotations.map(quotation => ({
                  value: quotation.id,
                  label: `${quotation.number} · ${quotation.customerName ?? quotation.projectName}`,
                }))}
                onChange={value => setQuotationId(value ?? "")}
              />
              {quotationsQuery.hasNextPage && (
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    size={BUTTON_SIZES.COMPACT}
                    text={EXECUTION_PLAN_COPY.LOAD_MORE_QUOTATIONS}
                    variant={BUTTON_VARIANTS.NEUTRAL}
                    onClick={async () => {
                      await quotationsQuery.fetchNextPage();
                    }}
                  />
                </Box>
              )}
              <TextField
                dir="auto"
                type={FIELD_TYPES.TEXT}
                validator={validateFreeText}
                title={EXECUTION_PLAN_COPY.PLAN_VERSION}
                value={planVersion}
                onChange={setPlanVersion}
              />
            </>
          )}
          {currentDraft && (
            <>
              <Chip
                variant={CHIP_VARIANTS.INSET}
                label={`${EXECUTION_PLAN_COPY.VERSION_PREFIX} ${currentDraft.planVersion}`}
              />
              {total === 0 ? (
                <NoticeBanner variant="error" title={EXECUTION_PLAN_COPY.CHECKLIST_EMPTY} />
              ) : (
                <>
                  <ProgressBar
                    title={EXECUTION_PLAN_COPY.CHECKLIST}
                    value={Math.round((confirmedCount / total) * 100)}
                    caption={formatChecklistProgress(confirmedCount, total)}
                  />
                  <Box component="div" role="status" sx={visuallyHidden}>
                    {confirmedCount} מתוך {total} אושרו
                  </Box>
                  <Box
                    component="ul"
                    sx={{
                      display: "grid",
                      gap: "8px",
                      margin: 0,
                      padding: 0,
                      listStyle: "none",
                      maxHeight: "min(46vh, 360px)",
                      overflowY: "auto",
                    }}
                  >
                    {currentDraft.checklist.map(item => (
                      <Box component="li" key={item.key}>
                        <ChecklistItem
                          label={item.label}
                          checked={item.confirmed}
                          disabled={busy}
                          onChange={checked => toggleItem(item.key, checked)}
                        />
                      </Box>
                    ))}
                  </Box>
                  {complete ? (
                    <NoticeBanner title={EXECUTION_PLAN_COPY.READY_TO_SEND} />
                  ) : (
                    <Box
                      component="p"
                      sx={{ margin: 0, fontSize: 13, color: theme.palette.textMuted }}
                    >
                      {EXECUTION_PLAN_COPY.CHECKLIST_INCOMPLETE}
                    </Box>
                  )}
                </>
              )}
            </>
          )}
          {error && <InlineError message={getApiErrorMessage(error)} />}
        </Box>
      }
    />
  );
};

export default ExecutionPlanSubmissionDialog;
