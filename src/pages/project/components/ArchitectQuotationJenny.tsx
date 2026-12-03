import { Box } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import Button from "../../../components/Button/Button";
import { useSessionUser } from "../../../store/session.store";
import CommercialExpectedSheets from "./CommercialExpectedSheets";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { ArchitectAnalysisContent } from "./ArchitectAnalysisStatus";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { DRIVE_FILE_COPY } from "../../../constants/drive-file.constant";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { useArchitectAnalysis } from "../../../hooks/architect-analysis.hook";
import { downloadCommercialCostingAction } from "../../../actions/drive.action";
import type { TArchitectUploadResult } from "../../../interfaces/drive-file.interface";
import { useRetryArchitectDraftMutation } from "../../../hooks/mutations/project.mutation";

interface IArchitectQuotationJennyProps {
  projectId: string;
  canRetry: boolean;
  upload: TArchitectUploadResult | null;
}

const QUOTATION_LABEL = "הצעה אוטומטית מהתוכניות";

export default function ArchitectQuotationJenny({
  projectId,
  canRetry,
  upload,
}: IArchitectQuotationJennyProps) {
  const user = useSessionUser();
  const canReadCosting = hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canEditSheets = canReadCosting && hasPermission(user, PERMISSIONS.PROJECTS_UPDATE);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const [recoveredUpload, setRecoveredUpload] = useState<TArchitectUploadResult | null>(null);
  const analysis = useArchitectAnalysis(projectId);
  const recovery = useRetryArchitectDraftMutation();
  const costing = useMutation({ mutationFn: downloadCommercialCostingAction });
  const dialog = useJennyDialog();
  const { open } = dialog;
  const { reset } = recovery;
  const pending = upload?.state === "pending" && upload !== recoveredUpload ? upload : null;

  useEffect(() => {
    if (upload) {
      reset();
      open();
    }
  }, [upload, open, reset]);

  return (
    <JennyDialog
      dialog={dialog}
      inputRef={focusRef}
      launcherText="מעקב הצעת מחיר"
      showLauncher={Boolean(upload || analysis.query.data || analysis.query.isError)}
    >
      <JennyHeader
        subtitlePrefix=""
        onClose={dialog.close}
        titleId={dialog.titleId}
        contextLabel={QUOTATION_LABEL}
        isFullScreen={dialog.isMobile}
      />
      <Box tabIndex={-1} ref={focusRef} sx={{ minHeight: 0, overflowY: "auto", p: 2 }}>
        {pending ? (
          <Box sx={{ display: "grid", gap: 1, justifyItems: "start" }}>
            <InlineError message={DRIVE_FILE_COPY.ARCHITECT_DRAFT_PENDING} />
            {canRetry && (
              <Button
                size="compact"
                isLoading={recovery.isPending}
                text={DRIVE_FILE_COPY.ARCHITECT_DRAFT_RETRY}
                onClick={() =>
                  recovery.mutate(
                    { projectId, input: pending.input },
                    { onSuccess: () => setRecoveredUpload(pending) },
                  )
                }
              />
            )}
            {recovery.isError && <InlineError message={getApiErrorMessage(recovery.error)} />}
          </Box>
        ) : (
          <ArchitectAnalysisContent canRetry={canRetry} analysis={analysis} projectId={projectId} />
        )}
        {!pending && !analysis.query.isError && !analysis.query.data && (
          <Box role="status">ממתינה לעדכון על קריאת התוכניות…</Box>
        )}
        {!pending && canEditSheets && analysis.query.data?.expectedSheets && (
          <Box sx={{ mt: 2 }}>
            <CommercialExpectedSheets
              projectId={projectId}
              expectedSheets={analysis.query.data.expectedSheets}
            />
          </Box>
        )}
        {!pending && canReadCosting && analysis.query.data?.commercialCosting && (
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
        {!pending && analysis.query.isError && (
          <Button size="compact" text="טעינה מחדש" onClick={() => void analysis.query.refetch()} />
        )}
      </Box>
    </JennyDialog>
  );
}
