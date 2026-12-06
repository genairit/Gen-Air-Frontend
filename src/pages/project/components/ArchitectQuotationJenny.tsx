import { useRef } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import JennyPlanSelection from "./JennyPlanSelection";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import CommercialExpectedSheets from "./CommercialExpectedSheets";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { ArchitectAnalysisContent } from "./ArchitectAnalysisStatus";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { buildProjectTabPath } from "../../../utilities/route.utility";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { PROJECT_TABS } from "../../../constants/project-workspace.constant";
import { useArchitectAnalysis } from "../../../hooks/architect-analysis.hook";
import { downloadCommercialCostingAction } from "../../../actions/drive.action";

interface IArchitectQuotationJennyProps {
  projectId: string;
  canRetry: boolean;
}

const QUOTATION_LABEL = "כתב כמויות והצעת מחיר מהתוכניות";

export default function ArchitectQuotationJenny({
  projectId,
  canRetry,
}: IArchitectQuotationJennyProps) {
  const user = useSessionUser();
  const canReadCosting = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canEditSheets = canReadCosting && hasPermission(user, PERMISSIONS.PROJECTS_UPDATE);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const analysis = useArchitectAnalysis(projectId);
  const showEstimates =
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ) &&
    (analysis.query.data?.state === "ready" || analysis.query.data?.state === "needs_information");
  const costing = useMutation({ mutationFn: downloadCommercialCostingAction });
  const dialog = useJennyDialog();
  return (
    <JennyDialog
      dialog={dialog}
      inputRef={focusRef}
      launcherText="כתב כמויות והצעה עם ג׳ני"
      showLauncher={Boolean(canRetry || analysis.query.data || analysis.query.isError)}
    >
      <JennyHeader
        subtitlePrefix=""
        onClose={dialog.close}
        titleId={dialog.titleId}
        contextLabel={QUOTATION_LABEL}
        isFullScreen={dialog.isMobile}
      />
      <Box tabIndex={-1} ref={focusRef} sx={{ minHeight: 0, overflowY: "auto", p: 2 }}>
        {canRetry && <JennyPlanSelection projectId={projectId} />}
        <ArchitectAnalysisContent canRetry={canRetry} analysis={analysis} projectId={projectId} />
        {showEstimates && (
          <Link to={buildProjectTabPath(projectId, PROJECT_TABS.estimates.id)}>
            לכתבי הכמויות בתיק
          </Link>
        )}
        {canEditSheets && analysis.query.data?.expectedSheets && (
          <Box sx={{ mt: 2 }}>
            <CommercialExpectedSheets
              projectId={projectId}
              expectedSheets={analysis.query.data.expectedSheets}
            />
          </Box>
        )}
        {canReadCosting && analysis.query.data?.commercialCosting && (
          <Box sx={{ mt: 2 }}>
            <Button
              size="compact"
              variant="neutral"
              isLoading={costing.isPending}
              text="הורדת גיליון תמחור פנימי"
              onClick={() => costing.mutate(projectId)}
            />
            {costing.isError && <InlineError message={getApiErrorMessage(costing.error)} />}
          </Box>
        )}
        {analysis.query.isError && (
          <Button size="compact" text="טעינה מחדש" onClick={() => void analysis.query.refetch()} />
        )}
      </Box>
    </JennyDialog>
  );
}
