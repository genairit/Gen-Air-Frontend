import {
  EXECUTION_PLAN_COPY,
  EXECUTION_PLAN_STATUS,
  formatChecklistProgress,
  EXECUTION_PLAN_STATUS_CHIP,
  EXECUTION_PLAN_STATUS_LABELS,
} from "../../../constants/execution-plan.constant";

import {
  useCancelExecutionPlanMutation,
  useDecideExecutionPlanMutation,
} from "../../../hooks/mutations/execution-plan.mutation";

import type { FC } from "react";
import { useState } from "react";
import { Box } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { useNavigate } from "react-router-dom";
import Chip from "../../../components/Chip/Chip";
import Icon from "../../../components/Icon/Icon";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import { theme } from "../../../constants/theme.constants";
import { ICON_NAMES } from "../../../constants/icon.constant";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import { CHIP_VARIANTS } from "../../../constants/chip.constant";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { PERMISSIONS } from "../../../constants/permission.constant";
import ProgressBar from "../../../components/ProgressBar/ProgressBar";
import InlineError from "../../../components/InlineError/InlineError";
import { hasPermission } from "../../../utilities/permission.utility";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { BUTTON_SIZES } from "../../../components/Button/constants/button.constants";
import { validateFreeText } from "../../../utilities/validators/free-text.validator";
import { buildApartmentPath, buildProjectPath } from "../../../utilities/route.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import type { IExecutionPlanSubmission } from "../../../interfaces/execution-plan.interface";
import { useQuotationExecutionPlansQuery } from "../../../hooks/queries/execution-plan.query";

interface IExecutionPlanReviewCardProps {
  blocked: boolean;
  quotationId: string;
}

interface IExecutionPlanReviewRowProps {
  blocked: boolean;
  submission: IExecutionPlanSubmission;
}

const ExecutionPlanReviewRow: FC<IExecutionPlanReviewRowProps> = ({ submission, blocked }) => {
  const navigate = useNavigate();
  const user = useSessionUser();
  const [comment, setComment] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);
  const decide = useDecideExecutionPlanMutation();
  const cancel = useCancelExecutionPlanMutation();
  const canReview =
    hasPermission(user, PERMISSIONS.EXECUTION_PLANS_APPROVE) &&
    submission.submittedById !== user?.id &&
    submission.status === EXECUTION_PLAN_STATUS.PENDING;
  const canCancel =
    submission.submittedById === user?.id &&
    [EXECUTION_PLAN_STATUS.DRAFT, EXECUTION_PLAN_STATUS.PENDING].some(
      status => status === submission.status,
    );
  const projectPath = submission.project?.parentProjectId
    ? buildApartmentPath(submission.project.parentProjectId, submission.projectId)
    : buildProjectPath(submission.projectId);
  const error = decide.error ?? cancel.error;
  const confirmed = submission.checklist.filter(item => item.confirmed).length;

  return (
    <Box
      sx={{
        display: "grid",
        gap: "12px",
        borderBlockStart: "1px solid",
        borderColor: "divider",
        paddingBlock: "16px",
      }}
    >
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
          <Chip
            label={EXECUTION_PLAN_STATUS_LABELS[submission.status]}
            variant={EXECUTION_PLAN_STATUS_CHIP[submission.status]}
          />
          <Chip isMonospace variant={CHIP_VARIANTS.INSET} label={submission.planVersion} />
          <Box component="span" sx={{ fontSize: 13, color: theme.palette.textMuted }}>
            {submission.project?.name ?? submission.projectId}
          </Box>
        </Box>
        {submission.submittedAt && (
          <Box component="span" sx={{ fontSize: 13, color: theme.palette.textMuted }}>
            {new Date(submission.submittedAt).toLocaleDateString("he-IL")}
          </Box>
        )}
      </Box>
      <Box sx={{ display: "grid", gap: "4px" }}>
        <Box
          dir="auto"
          component="a"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${EXECUTION_PLAN_COPY.OPEN_IN_DRIVE}: ${submission.driveFileName}`}
          href={`https://drive.google.com/open?id=${encodeURIComponent(submission.driveFileId)}`}
          sx={{ display: "flex", alignItems: "center", gap: "8px", color: theme.palette.primary }}
        >
          <Icon size={18} name={ICON_NAMES.OPEN} color={theme.palette.primary} />
          {submission.driveFileName}
        </Box>
        <Box component="span" sx={{ fontSize: 12, color: theme.palette.textMuted }}>
          {EXECUTION_PLAN_COPY.DRIVE_VERSION_LABEL}: {submission.driveFileVersion}
        </Box>
      </Box>
      {canReview && (
        <NoticeBanner variant="warning" title={EXECUTION_PLAN_COPY.FILE_MAY_HAVE_CHANGED} />
      )}
      <ProgressBar
        size="small"
        title={EXECUTION_PLAN_COPY.CHECKLIST}
        caption={formatChecklistProgress(confirmed, submission.checklist.length)}
        value={
          submission.checklist.length
            ? Math.round((confirmed / submission.checklist.length) * 100)
            : 0
        }
      />
      <Box component="details" open={confirmed < submission.checklist.length}>
        <Box component="summary" sx={{ cursor: "pointer", fontSize: 13 }}>
          {EXECUTION_PLAN_COPY.SHOW_CHECKLIST}
        </Box>
        <Box component="ul" sx={{ margin: 0, paddingInlineStart: "24px" }}>
          {submission.checklist.map(item => (
            <Box component="li" key={item.key}>
              <Box aria-hidden component="span">
                {item.confirmed ? "✓" : "○"}{" "}
              </Box>
              <Box component="span" sx={visuallyHidden}>
                {item.confirmed ? EXECUTION_PLAN_COPY.CONFIRMED : EXECUTION_PLAN_COPY.NOT_CONFIRMED}
                :{" "}
              </Box>
              {item.label}
            </Box>
          ))}
        </Box>
      </Box>
      {submission.returnComment && (
        <NoticeBanner
          lines={[submission.returnComment]}
          title={EXECUTION_PLAN_COPY.REVIEWER_NOTE}
        />
      )}
      {canReview && (
        <Box sx={{ display: "grid", gap: "12px" }}>
          <TextField
            multiline
            minRows={2}
            value={comment}
            onChange={setComment}
            type={FIELD_TYPES.TEXT}
            validator={validateFreeText}
            title={EXECUTION_PLAN_COPY.RETURN_COMMENT}
            helperText={EXECUTION_PLAN_COPY.RETURN_COMMENT_HELPER}
          />
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            <Button
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_PLAN_COPY.APPROVE}
              disabled={blocked || decide.isPending}
              onClick={() => decide.mutate({ submission, decision: "approve", comment: "" })}
            />
            <Button
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_PLAN_COPY.RETURN}
              variant={BUTTON_VARIANTS.NEUTRAL}
              disabled={blocked || decide.isPending || !comment.trim()}
              onClick={() => decide.mutate({ submission, decision: "return", comment })}
            />
          </Box>
        </Box>
      )}
      {canCancel && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {!confirmCancel && (
            <Button
              disabled={blocked}
              size={BUTTON_SIZES.COMPACT}
              text={EXECUTION_PLAN_COPY.CANCEL}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => setConfirmCancel(true)}
            />
          )}
          {confirmCancel && (
            <>
              <Box component="span" sx={{ alignSelf: "center", fontSize: 13 }}>
                {EXECUTION_PLAN_COPY.CONFIRM_CANCEL_TEXT}
              </Box>
              <Button
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.DANGER}
                disabled={blocked || cancel.isPending}
                text={EXECUTION_PLAN_COPY.CONFIRM_CANCEL}
                onClick={() => cancel.mutate(submission)}
              />
              <Button
                size={BUTTON_SIZES.COMPACT}
                text={EXECUTION_PLAN_COPY.BACK}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => setConfirmCancel(false)}
              />
            </>
          )}
        </Box>
      )}
      {submission.status === EXECUTION_PLAN_STATUS.RETURNED &&
        submission.submittedById === user?.id && (
          <Button
            size={BUTTON_SIZES.COMPACT}
            variant={BUTTON_VARIANTS.NEUTRAL}
            text={EXECUTION_PLAN_COPY.RESUBMIT}
            onClick={() => navigate(projectPath)}
          />
        )}
      {error && <InlineError message={getApiErrorMessage(error)} />}
    </Box>
  );
};

const ExecutionPlanReviewCard: FC<IExecutionPlanReviewCardProps> = ({ quotationId, blocked }) => {
  const query = useQuotationExecutionPlansQuery(quotationId, true);

  if (query.isSuccess && query.data.length === 0) {
    return null;
  }

  return (
    <Box component="section" aria-label={EXECUTION_PLAN_COPY.REVIEW_TITLE}>
      <Card gap="16px">
        <CardHeader icon={ICON_NAMES.DOCUMENT} title={EXECUTION_PLAN_COPY.REVIEW_TITLE} />
        {query.isPending && <LoadingState label={EXECUTION_PLAN_COPY.LOADING} />}
        {query.isError && <InlineError message={getApiErrorMessage(query.error)} />}
        {query.data?.map(submission => (
          <ExecutionPlanReviewRow blocked={blocked} key={submission.id} submission={submission} />
        ))}
      </Card>
    </Box>
  );
};

export default ExecutionPlanReviewCard;
