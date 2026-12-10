import {
  isPopupDue,
  readPopupShown,
  writePopupShown,
} from "../../utilities/follow-up-popup.utility";

import {
  useUnseenOrdersQuery,
  useMarkOrderSeenMutation,
} from "../../hooks/queries/unseen-orders.query";

import {
  FOLLOW_UP_POPUP_COPY,
  BILLING_POPUP_INTERVAL_MS,
  BILLING_POPUP_STORAGE_KEY,
  FOLLOW_UP_POPUP_INTERVAL_MS,
  FOLLOW_UP_POPUP_STORAGE_KEY,
} from "../../constants/follow-up-popup.constant";

import { useState } from "react";
import { Box } from "@mui/material";
import Button from "../Button/Button";
import { useNavigate } from "react-router-dom";
import GenericPopup from "../GenericPopup/GenericPopup";
import { QUOTATION_INTENT } from "../../constants/quotation.constant";
import { BUTTON_VARIANTS } from "../Button/constants/button.constants";
import { useFollowUpsQuery, usePostponePlanMutation } from "../../hooks/queries/follow-up.query";
import { buildTaskPath, buildProjectPath, buildQuotationPath } from "../../utilities/route.utility";

interface Props {
  /** "followups": my stale drafts / unanswered quotes / waiting tasks; "billing": new orders for the billing desk. */
  kind: "followups" | "billing";
}

/** The pop-up the prototype opens by itself (showFollowups / showBillingAlerts): once per interval, only when there is something. */
const FollowUpPopup = ({ kind }: Props) => {
  const billing = kind === "billing";
  const key = billing ? BILLING_POPUP_STORAGE_KEY : FOLLOW_UP_POPUP_STORAGE_KEY;
  const interval = billing ? BILLING_POPUP_INTERVAL_MS : FOLLOW_UP_POPUP_INTERVAL_MS;
  const navigate = useNavigate();
  const followUps = useFollowUpsQuery();
  const orders = useUnseenOrdersQuery();
  const seen = useMarkOrderSeenMutation();
  const postponePlan = usePostponePlanMutation();
  const [dismissed, setDismissed] = useState(false);
  const [shownAt] = useState(() => readPopupShown(key));
  const [now] = useState(() => Date.now());
  const quotations = billing ? [] : (followUps.data?.quotations ?? []);
  const tasks = billing ? [] : (followUps.data?.tasks ?? []);
  const plans = billing ? [] : (followUps.data?.plans ?? []);
  const unseen = billing ? (orders.data ?? []) : [];
  const hasItems = quotations.length + tasks.length + plans.length + unseen.length > 0;
  const open = hasItems && !dismissed && isPopupDue(shownAt, now, interval);

  const close = () => {
    writePopupShown(key);
    setDismissed(true);
  };
  const go = (path: string, state?: { quotationIntent: string }) => {
    close();
    navigate(path, state ? { state } : undefined);
  };

  if (!open) return null;

  return (
    <GenericPopup
      open
      maxWidth="md"
      onClose={close}
      title={billing ? FOLLOW_UP_POPUP_COPY.BILLING_TITLE : FOLLOW_UP_POPUP_COPY.TITLE}
      guidelines={
        billing ? FOLLOW_UP_POPUP_COPY.BILLING_GUIDELINES : FOLLOW_UP_POPUP_COPY.GUIDELINES
      }
      buttons={{
        primary: { text: FOLLOW_UP_POPUP_COPY.CLOSE, onClick: close },
        secondary: billing
          ? {
              text: FOLLOW_UP_POPUP_COPY.BILLING_ALL_SEEN,
              onClick: async () => {
                await Promise.all(unseen.map(order => seen.mutateAsync(order.id)));
                close();
              },
            }
          : undefined,
      }}
      content={
        <Box sx={{ display: "grid", gap: 1 }}>
          {quotations.map(notice => (
            <Box key={notice.quotationId} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Box component="b">{notice.number}</Box> · {notice.customerName ?? ""}
              </Box>
              <Button
                size="compact"
                text={FOLLOW_UP_POPUP_COPY.OPEN}
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => go(buildQuotationPath(notice.quotationId))}
              />
              {notice.kind === "awaiting_customer" && (
                <Button
                  size="compact"
                  text="הזמנה"
                  variant={BUTTON_VARIANTS.SECONDARY}
                  onClick={() =>
                    go(buildQuotationPath(notice.quotationId), {
                      quotationIntent: QUOTATION_INTENT.ORDER,
                    })
                  }
                />
              )}
            </Box>
          ))}
          {tasks.map(notice => (
            <Box key={notice.taskId} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                {FOLLOW_UP_POPUP_COPY.TASK}: {notice.title}
              </Box>
              <Button
                size="compact"
                text={FOLLOW_UP_POPUP_COPY.OPEN}
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => go(buildTaskPath(notice.taskId))}
              />
            </Box>
          ))}
          {plans.map(notice => (
            <Box key={notice.planId} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                {FOLLOW_UP_POPUP_COPY.PLAN}: {notice.projectName}
              </Box>
              <Button
                size="compact"
                text={FOLLOW_UP_POPUP_COPY.OPEN}
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => go(buildProjectPath(notice.projectId))}
              />
              <Button
                size="compact"
                text={FOLLOW_UP_POPUP_COPY.PLAN_LATER}
                variant={BUTTON_VARIANTS.NEUTRAL}
                disabled={postponePlan.isPending}
                onClick={() => postponePlan.mutate(notice.planId)}
              />
            </Box>
          ))}
          {unseen.map(order => (
            <Box key={order.id} sx={{ display: "flex", gap: 1, alignItems: "center" }}>
              <Box sx={{ flex: 1 }}>
                <Box component="b">{order.number}</Box> · {order.customerName}
              </Box>
              <Button
                size="compact"
                text={FOLLOW_UP_POPUP_COPY.OPEN}
                variant={BUTTON_VARIANTS.SECONDARY}
                onClick={() => {
                  seen.mutate(order.id);
                  go(buildQuotationPath(order.id));
                }}
              />
            </Box>
          ))}
        </Box>
      }
    />
  );
};

export default FollowUpPopup;
