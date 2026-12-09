import {
  DRAWING_TABS,
  DRAWING_STATUS_LABELS,
  DRAWING_ACTION_LABELS,
} from "../../../constants/engineering-drawing.constant";

import type {
  DrawingAction,
  IEngineeringDrawing,
} from "../../../interfaces/engineering-drawing.interface";

import { useState } from "react";
import Tabs from "../../../components/Tabs/Tabs";
import { Box, useMediaQuery } from "@mui/material";
import Button from "../../../components/Button/Button";
import EngineeringDrawingPdf from "./EngineeringDrawingPdf";
import CheckBox from "../../../components/CheckBox/CheckBox";
import { useSessionUser } from "../../../store/session.store";
import TextField from "../../../components/TextField/TextField";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { MOBILE_LAYOUT_QUERY } from "../../../constants/layout.constant";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import ApproverNotice from "../../../components/ApproverNotice/ApproverNotice";
import { useDrawingMutation } from "../../../hooks/queries/engineering-drawing.query";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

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
  const [checks, setChecks] = useState<string[]>([]);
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
              ...(action === "send" ? { recipient } : {}),
              ...(action === "complete" ? { checks } : {}),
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
  return (
    <>
      <Box component="strong">{DRAWING_STATUS_LABELS[drawing.status]}</Box>
      <Box dir="auto" component="span">
        {drawing.fileName ?? "טרם הוגש קובץ"} · גרסה {drawing.version}
      </Box>
      {constraints && <Box component="p">{constraints}</Box>}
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
            <Box
              component="details"
              open={drawing.status === "review" || drawing.status === "accepted"}
            >
              <Box component="summary">בדיקות הנדסיות</Box>
              {canSubmit && drawing.status === "accepted" ? (
                drawing.checklist.map(c => (
                  <CheckBox
                    key={c}
                    text={c}
                    value={checks.includes(c)}
                    disabled={decision.isPending}
                    onChange={v =>
                      setChecks(items => (v ? [...items, c] : items.filter(item => item !== c)))
                    }
                  />
                ))
              ) : (
                <Box component="ul">
                  {drawing.checklist.map(c => (
                    <Box key={c} component="li">
                      {c}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
            <Box open component="details">
              <Box component="summary">היסטוריית הגרסה</Box>
              <Box component="ol">
                {drawing.events.map((e, index) => (
                  <Box key={index} component="li">
                    <Box component="strong">{DRAWING_STATUS_LABELS[e.status]}</Box> · {e.actorName}{" "}
                    · {new Date(e.at).toLocaleString("he-IL")}
                    {e.recipient && <Box component="div">נמען: {e.recipient}</Box>}
                    {e.note && (
                      <Box dir="auto" component="div">
                        {e.note}
                      </Box>
                    )}
                    {e.checks.length > 0 && (
                      <Box component="div">נבדקו {e.checks.length} סעיפים</Box>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
            {drawing.status === "review" && (
              <ApproverNotice role="planApprover" label="מאשרי תוכניות" />
            )}
            {canSubmit && drawing.status === "ready" && (
              <TextField
                maxLength={250}
                value={recipient}
                type={FIELD_TYPES.TEXT}
                onChange={setRecipient}
                title="נמען (לקוח או אדריכל)"
              />
            )}
            {((canReview && drawing.status === "review") ||
              (canSubmit && drawing.status === "sent")) && (
              <TextField
                multiline
                value={note}
                maxLength={2000}
                onChange={setNote}
                type={FIELD_TYPES.TEXT}
                title="הערות / סיבת החזרה לתיקון"
              />
            )}
            {canReview && drawing.status === "review" && (
              <>
                {actionButton("approve")}
                {actionButton("return", !note.trim())}
              </>
            )}
            {canSubmit && drawing.status === "ready" && actionButton("send", !recipient.trim())}
            {canSubmit && drawing.status === "sent" && (
              <>
                {actionButton("accept")}
                {actionButton("correct", !note.trim())}
              </>
            )}
            {canSubmit && drawing.status === "complete" && actionButton("execute")}
            {canSubmit &&
              drawing.status === "accepted" &&
              actionButton("complete", checks.length !== drawing.checklist.length)}
            {decision.isError && <InlineError message={getApiErrorMessage(decision.error)} />}
          </Box>
        )}
      </Box>
    </>
  );
}
