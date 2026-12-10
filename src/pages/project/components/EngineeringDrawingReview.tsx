import {
  DRAWING_TABS,
  PLAN_DRAWER_COPY,
  DRAWING_STATUS_LABELS,
  DRAWING_ACTION_LABELS,
} from "../../../constants/engineering-drawing.constant";

import type {
  DrawingAction,
  IEngineeringDrawing,
} from "../../../interfaces/engineering-drawing.interface";

import { useState } from "react";
import PlanFilesCard from "./PlanFilesCard";
import PlanDriftBanner from "./PlanDriftBanner";
import PlanHistoryCard from "./PlanHistoryCard";
import Tabs from "../../../components/Tabs/Tabs";
import { Box, useMediaQuery } from "@mui/material";
import PlanChecklistCard from "./PlanChecklistCard";
import Button from "../../../components/Button/Button";
import EngineeringDrawingPdf from "./EngineeringDrawingPdf";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import ApproverNotice from "../../../components/ApproverNotice/ApproverNotice";
import { useDrawingMutation } from "../../../hooks/queries/engineering-drawing.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { filesChangedSince, missingForExecution } from "../../../utilities/plan-files.utility";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

export default function EngineeringDrawingReview({
  projectId,
  drawing,
  isLatest,
  constraints,
}: {
  projectId: string;
  drawing: IEngineeringDrawing;
  isLatest: boolean;
  constraints?: string;
}) {
  const [tab, setTab] = useState("review");
  const [note, setNote] = useState("");
  const [recipient, setRecipient] = useState("");
  const mobile = useMediaQuery(MOBILE_LAYOUT_QUERY);
  const user = useSessionUser();
  const canReview =
    isLatest &&
    hasPermission(user, PERMISSIONS.EXECUTION_PLANS_APPROVE) &&
    user?.id !== drawing.submitterId;
  const canSubmit = isLatest && hasPermission(user, PERMISSIONS.EXECUTION_PLANS_SUBMIT);
  const decision = useDrawingMutation(projectId);
  const actionButton = (action: DrawingAction, disabled = false) => (
    <Button
      key={action}
      text={DRAWING_ACTION_LABELS[action]}
      disabled={disabled || decision.isPending}
      onClick={() =>
        decision.mutate(
          {
            id: drawing.id,
            decision: {
              action,
              note,
              ...(["send", "resend", "execute"].includes(action) ? { recipient } : {}),
              ...(action === "complete" ? { checks: drawing.checklist } : {}),
            },
          },
          {
            onSuccess: () => {
              setNote("");
              setRecipient("");
            },
          },
        )
      }
    />
  );
  const lastReturned = drawing.status === "returned" ? drawing.events.at(-2)?.status : null;
  const fixable = lastReturned === "accepted" || lastReturned === "complete";
  const missing = drawing.status === "complete" ? missingForExecution(drawing.files) : [];
  const checklistOpen = canSubmit && drawing.status === "accepted";
  const allChecked = drawing.checklist.every(item => drawing.checks.includes(item));
  const changedSinceClient =
    ["accepted", "complete"].includes(drawing.status) &&
    filesChangedSince(drawing.files, drawing.clientSnapshot);
  const needsRecipient =
    canSubmit && ["ready", "sent", "complete"].includes(drawing.status) && isLatest;
  const needsNote =
    (canReview && drawing.status === "review") ||
    (canSubmit && ["sent", "accepted", "complete"].includes(drawing.status));
  return (
    <>
      <Box component="strong">{DRAWING_STATUS_LABELS[drawing.status]}</Box>
      <Box dir="auto" component="span">
        {drawing.fileName ?? "טרם הוגש קובץ"} · גרסה {drawing.version}
      </Box>
      {constraints && <Box component="p">{constraints}</Box>}
      {changedSinceClient && (
        <NoticeBanner variant={NOTICE_VARIANTS.warning} title={PLAN_DRAWER_COPY.FILES_CHANGED} />
      )}
      {drawing.status === "executing" && (
        <PlanDriftBanner drawing={drawing} projectId={projectId} />
      )}
      {mobile && (
        <Tabs
          activeId={tab}
          onChange={setTab}
          items={DRAWING_TABS}
          ariaLabel="תצוגת תוכנית ובדיקה"
        />
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: mobile ? "minmax(0,1fr)" : "minmax(0,1.4fr) minmax(16rem,1fr)",
          gap: 2,
          alignItems: "start",
        }}
      >
        {(!mobile || tab === "plan") && drawing.fileName === null && (
          <Box component="p">
            התוכנית בתכנון. כשהקובץ מוכן, בוחרים אותו מתיקיית התוכניות ומגישים לבדיקה.
          </Box>
        )}
        {(!mobile || tab === "plan") && drawing.fileName !== null && (
          <EngineeringDrawingPdf
            id={drawing.id}
            key={drawing.id}
            projectId={projectId}
            name={drawing.fileName}
          />
        )}
        {(!mobile || tab === "review") && (
          <Box sx={{ display: "grid", gap: 1.5 }}>
            <PlanFilesCard drawing={drawing} isLatest={isLatest} projectId={projectId} />
            {drawing.review && (
              <Box dir="auto" role="note">
                {PLAN_DRAWER_COPY.REVIEW_DONE} {drawing.review.by} ·{" "}
                {new Date(drawing.review.at).toLocaleString("he-IL")}
                {drawing.review.note && <Box component="div">{drawing.review.note}</Box>}
              </Box>
            )}
            {["accepted", "returned", "complete", "executing"].includes(drawing.status) ? (
              <PlanChecklistCard drawing={drawing} projectId={projectId} editable={checklistOpen} />
            ) : (
              <Box component="details" open={drawing.status === "review"}>
                <Box component="summary">בדיקות הנדסיות</Box>
                <Box component="ul">
                  {drawing.checklist.map(c => (
                    <Box key={c} component="li">
                      {c}
                    </Box>
                  ))}
                </Box>
              </Box>
            )}
            <PlanHistoryCard drawing={drawing} />
            {drawing.status === "review" && (
              <ApproverNotice role="planApprover" label="מאשרי תוכניות" />
            )}
            {needsRecipient && (
              <TextField
                maxLength={250}
                value={recipient}
                type={FIELD_TYPES.TEXT}
                onChange={setRecipient}
                title={
                  drawing.status === "complete"
                    ? PLAN_DRAWER_COPY.EXEC_RECIPIENT
                    : "נמען (לקוח או אדריכל)"
                }
              />
            )}
            {needsNote && (
              <TextField
                multiline
                value={note}
                maxLength={2000}
                onChange={setNote}
                type={FIELD_TYPES.TEXT}
                title={
                  drawing.status === "complete"
                    ? PLAN_DRAWER_COPY.EXEC_NOTE
                    : "הערות / סיבת החזרה לתיקון"
                }
              />
            )}
            {missing.length > 0 && (
              <Box role="alert">
                {PLAN_DRAWER_COPY.MISSING_FOR_NEXT}: <Box component="b">{missing.join(", ")}</Box>
              </Box>
            )}
            {canReview && drawing.status === "review" && (
              <>
                {actionButton("approve")}
                {actionButton("return", !note.trim())}
              </>
            )}
            {canSubmit && drawing.status === "ready" && (
              <>
                {actionButton("send", !recipient.trim())}
                {actionButton("skip_client")}
              </>
            )}
            {canSubmit && drawing.status === "sent" && (
              <>
                {actionButton("accept")}
                {actionButton("resend", !recipient.trim())}
                {actionButton("correct", !note.trim())}
              </>
            )}
            {canSubmit && drawing.status === "accepted" && (
              <>
                {actionButton("complete", !allChecked)}
                {actionButton("reject", !note.trim())}
              </>
            )}
            {canSubmit && drawing.status === "returned" && fixable && actionButton("fixed")}
            {canSubmit && drawing.status === "complete" && (
              <>
                {actionButton("execute", missing.length > 0 || !recipient.trim())}
                {actionButton("reject", !note.trim())}
              </>
            )}
            {decision.isError && <InlineError message={getApiErrorMessage(decision.error)} />}
          </Box>
        )}
      </Box>
    </>
  );
}
