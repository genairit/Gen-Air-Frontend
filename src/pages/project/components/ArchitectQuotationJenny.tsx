import { useRef } from "react";
import { Box } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import JennyPlanSelection from "./JennyPlanSelection";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import CommercialExpectedSheets from "./CommercialExpectedSheets";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { ArchitectAnalysisContent } from "./ArchitectAnalysisStatus";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useArchitectAnalysis } from "../../../hooks/architect-analysis.hook";
import { downloadCommercialCostingAction } from "../../../actions/drive.action";
import { buildEstimateDetailPath } from "../../../utilities/engineering-estimate.utility";

interface IArchitectQuotationJennyProps {
  projectId: string;
  canRetry: boolean;
}

const QUOTATION_LABEL = "כתב כמויות מהתוכניות";

export default function ArchitectQuotationJenny({
  projectId,
  canRetry,
}: IArchitectQuotationJennyProps) {
  const user = useSessionUser();
  const canReadCosting = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canEditSheets = canReadCosting && hasPermission(user, PERMISSIONS.PROJECTS_UPDATE);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const analysis = useArchitectAnalysis(projectId);
  const location = useLocation();
  const canReadEstimate = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const options =
    analysis.query.data?.commercialLinks?.flatMap(option =>
      option.estimateId ? [{ id: option.estimateId, name: option.name }] : [],
    ) ?? [];
  const primary = analysis.query.data?.estimateId;
  const estimates = options.length ? options : primary ? [{ id: primary, name: "" }] : [];
  const costing = useMutation({ mutationFn: downloadCommercialCostingAction });
  const dialog = useJennyDialog();
  return (
    <JennyDialog
      dialog={dialog}
      inputRef={focusRef}
      launcherText="כתב כמויות עם ג׳ני"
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
        {canReadEstimate &&
          estimates.map(estimate => (
            <Link
              key={estimate.id}
              to={buildEstimateDetailPath(estimate.id)}
              state={{
                estimateProject: projectId,
                returnPath: location.pathname + location.search,
                buildingSearch: location.state?.buildingSearch,
              }}
            >
              {estimate.name ? `פתיחת כתב הכמויות · ${estimate.name}` : "פתיחת כתב הכמויות"}
            </Link>
          ))}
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
