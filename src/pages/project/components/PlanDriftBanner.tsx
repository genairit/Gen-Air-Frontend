import { Box } from "@mui/material";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import NoticeBanner from "../../../components/NoticeBanner/NoticeBanner";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { usePlanActions } from "../../../hooks/queries/engineering-drawing.query";
import type { IEngineeringDrawing } from "../../../interfaces/engineering-drawing.interface";
import {
  PLAN_DRAWER_COPY,
  PLAN_FILE_SLOT_LABELS,
} from "../../../constants/engineering-drawing.constant";
import { NOTICE_VARIANTS } from "../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

/** Files changed in Drive after the plan went to execution: shown with who must decide, never taken in silently. */
const PlanDriftBanner = ({
  drawing,
  projectId,
}: {
  projectId: string;
  drawing: IEngineeringDrawing;
}) => {
  const { acknowledgeDrift } = usePlanActions(projectId);
  const canAck = hasPermission(useSessionUser(), PERMISSIONS.EXECUTION_PLANS_APPROVE);
  const drift = drawing.driveDrift;
  if (!drift || drift.length === 0) return null;

  return (
    <NoticeBanner
      variant={NOTICE_VARIANTS.error}
      title={PLAN_DRAWER_COPY.DRIFT_TITLE}
      lines={[PLAN_DRAWER_COPY.DRIFT_HELP]}
      actions={
        <Box sx={{ display: "grid", gap: "6px" }}>
          {drift.map(item => (
            <Box key={item.slot}>
              {PLAN_FILE_SLOT_LABELS[item.slot]}:{" "}
              <Box component="a" href={item.url} target="_blank" rel="noopener noreferrer">
                {item.title}
              </Box>
              {item.modified && ` · ${new Date(item.modified).toLocaleString("he-IL")}`}
              {item.sent && ` (${PLAN_DRAWER_COPY.DRIFT_SENT}: ${item.sent})`}
            </Box>
          ))}
          {canAck && (
            <Button
              text={PLAN_DRAWER_COPY.DRIFT_ACK}
              disabled={acknowledgeDrift.isPending}
              onClick={() => acknowledgeDrift.mutate(drawing.id)}
            />
          )}
          {acknowledgeDrift.isError && (
            <InlineError message={getApiErrorMessage(acknowledgeDrift.error)} />
          )}
        </Box>
      }
    />
  );
};

export default PlanDriftBanner;
