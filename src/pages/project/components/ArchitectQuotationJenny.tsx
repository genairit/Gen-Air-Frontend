import {
  estimateOrigin,
  buildEstimateDetailPath,
} from "../../../utilities/engineering-estimate.utility";

import { useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import JennyPlanSelection from "./JennyPlanSelection";
import Button from "../../../components/Button/Button";
import DropZone from "../../../components/DropZone/DropZone";
import { useSessionUser } from "../../../store/session.store";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CommercialExpectedSheets from "./CommercialExpectedSheets";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { ArchitectAnalysisContent } from "./ArchitectAnalysisStatus";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useImportEstimate } from "../../../hooks/engineering-estimate.hook";
import { useArchitectAnalysis } from "../../../hooks/architect-analysis.hook";
import { downloadCommercialCostingAction } from "../../../actions/drive.action";

interface IArchitectQuotationJennyProps {
  projectId: string;
  canRetry: boolean;
  canImport: boolean;
  showPlans: boolean;
}

const QUOTATION_LABEL = "כתב כמויות מהתוכניות";

export default function ArchitectQuotationJenny({
  projectId,
  canRetry,
  canImport,
  showPlans,
}: IArchitectQuotationJennyProps) {
  const user = useSessionUser();
  const canReadCosting = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canEditSheets = canReadCosting && hasPermission(user, PERMISSIONS.PROJECTS_UPDATE);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const analysis = useArchitectAnalysis(projectId, showPlans);
  const location = useLocation();
  const navigate = useNavigate();
  const canReadEstimate = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ);
  const options =
    analysis.query.data?.commercialLinks?.flatMap(option =>
      option.estimateId ? [{ id: option.estimateId, name: option.name }] : [],
    ) ?? [];
  const primary = analysis.query.data?.estimateId;
  const estimates = options.length ? options : primary ? [{ id: primary, name: "" }] : [];
  const costing = useMutation({ mutationFn: downloadCommercialCostingAction });
  const dialog = useJennyDialog();
  const upload = useImportEstimate(projectId);
  const [attempt, setAttempt] = useState<{ file: File; requestId: string }>();
  const uploadLock = useRef(false);
  const importFile = (input: { file: File; requestId: string }): void => {
    if (uploadLock.current) return;
    uploadLock.current = true;
    setAttempt(input);
    upload.mutate(input, {
      onSuccess: estimate => {
        dialog.close();
        navigate(buildEstimateDetailPath(estimate.id), {
          state: estimateOrigin(location, projectId),
        });
      },
      onSettled: () => {
        uploadLock.current = false;
      },
    });
  };
  return (
    <JennyDialog
      dialog={dialog}
      inputRef={focusRef}
      launcherText="כתב כמויות עם ג׳ני"
      showLauncher={Boolean(
        canImport || (showPlans && (canRetry || analysis.query.data || analysis.query.isError)),
      )}
    >
      <JennyHeader
        subtitlePrefix=""
        onClose={dialog.close}
        titleId={dialog.titleId}
        isFullScreen={dialog.isMobile}
        contextLabel={canImport ? "כתב כמויות" : QUOTATION_LABEL}
      />
      <Box tabIndex={-1} ref={focusRef} sx={{ minHeight: 0, overflowY: "auto", p: 2 }}>
        {canRetry && <JennyPlanSelection projectId={projectId} />}
        {showPlans && (
          <ArchitectAnalysisContent canRetry={canRetry} analysis={analysis} projectId={projectId} />
        )}
        {canImport && (
          <>
            <DropZone
              compact
              multiple={false}
              accept=".xlsx,.pdf"
              buttonLabel="בחירת קובץ"
              disabled={upload.isPending}
              title="ייבוא כתב כמויות מקובץ"
              description="Excel ‏(XLSX) או PDF עם טקסט ניתן לבחירה, עד 4 MB"
              onFilesSelected={files => {
                if (files[0]) importFile({ file: files[0], requestId: crypto.randomUUID() });
              }}
            />
            {upload.isPending && <Typography role="status">ג׳ני קוראת את כתב הכמויות…</Typography>}
            {upload.isError && (
              <>
                <InlineError message={getApiErrorMessage(upload.error)} />
                {attempt && <Button text="ניסיון חוזר" onClick={() => importFile(attempt)} />}
              </>
            )}
          </>
        )}
        {showPlans &&
          canReadEstimate &&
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
        {showPlans && canEditSheets && analysis.query.data?.expectedSheets && (
          <Box sx={{ mt: 2 }}>
            <CommercialExpectedSheets
              projectId={projectId}
              expectedSheets={analysis.query.data.expectedSheets}
            />
          </Box>
        )}
        {showPlans && canReadCosting && analysis.query.data?.commercialCosting && (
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
        {showPlans && analysis.query.isError && (
          <Button size="compact" text="טעינה מחדש" onClick={() => void analysis.query.refetch()} />
        )}
      </Box>
    </JennyDialog>
  );
}
