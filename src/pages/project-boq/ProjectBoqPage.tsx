import {
  useSavePurchaseBillMutation,
  useExportPurchaseBillMutation,
} from "../../hooks/mutations/project-boq.mutation";

import { usePageStyles } from "../page.style";
import { Box, Link, Typography } from "@mui/material";
import PurchaseWorkspace from "./PurchaseWorkspace";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSessionUser } from "../../store/session.store";
import { PERMISSIONS } from "../../constants/permission.constant";
import PurchaseBillDelete from "./components/PurchaseBillDelete";
import InlineError from "../../components/InlineError/InlineError";
import { hasPermission } from "../../utilities/permission.utility";
import { buildProjectTabPath } from "../../utilities/route.utility";
import { useProjectQuery } from "../../hooks/queries/project.query";
import PurchaseBillEditor from "./components/PurchaseBillEditor";
import LoadingState from "../../components/LoadingState/LoadingState";
import { projectBoqService } from "../../services/project-boq.service";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { PROJECT_TABS } from "../../constants/project-workspace.constant";
import type { IBoqLineEdit } from "../../interfaces/project-boq.interface";
import { useEstimateStyles } from "../engineering-estimates/engineering-estimates.style";
import { PURCHASE_BILL_COPY, PURCHASE_BILL_QUERY_KEYS } from "../../constants/project-boq.constant";

const ProjectBoqPage = () => {
  const { projectId = "" } = useParams();
  const styles = usePageStyles();
  const estimateStyles = useEstimateStyles();
  const user = useSessionUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canManage = hasPermission(user, PERMISSIONS.PROJECT_BOQ_MANAGE);
  const canExport = canManage && hasPermission(user, PERMISSIONS.DRIVE_UPLOAD);
  const project = useProjectQuery(projectId);
  const boq = useQuery({
    queryKey: PURCHASE_BILL_QUERY_KEYS.BILL(projectId),
    queryFn: () => projectBoqService.get(projectId),
    enabled: projectId.length > 0,
  });
  const save = useSavePurchaseBillMutation(projectId);
  const exportBill = useExportPurchaseBillMutation(projectId);
  const current = boq.data;
  const projectName = project.data?.name ?? "";

  const updateLine = async (lineId: string, edit: IBoqLineEdit): Promise<void> => {
    const updated = await projectBoqService.updateLine(projectId, lineId, edit);
    queryClient.setQueryData(PURCHASE_BILL_QUERY_KEYS.BILL(projectId), updated);
    await queryClient.invalidateQueries({ queryKey: PURCHASE_BILL_QUERY_KEYS.WORKSPACE(projectId) });
  };

  const backToProject = () =>
    navigate(buildProjectTabPath(projectId, PROJECT_TABS.purchase.id), { replace: true });

  const feedback = (
    <>
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      {save.isSuccess && <Typography role="status">{PURCHASE_BILL_COPY.SAVED}</Typography>}
      {exportBill.isError && <InlineError message={getApiErrorMessage(exportBill.error)} />}
      {exportBill.isSuccess && (
        <Typography role="status">
          {PURCHASE_BILL_COPY.EXPORTED}
          {" · "}
          <Link href={exportBill.data.fileUrl} target="_blank" rel="noopener noreferrer">
            {PURCHASE_BILL_COPY.OPEN_FILE}
          </Link>
        </Typography>
      )}
    </>
  );

  if (boq.isPending || project.isPending) {
    return <LoadingState />;
  }

  if (boq.error || project.error || !current) {
    return <InlineError message={getApiErrorMessage(boq.error ?? project.error)} />;
  }

  return (
    <Box sx={styles.page}>
      <Box sx={styles.header}>
        <Typography component="h1" sx={estimateStyles.title}>
          {PURCHASE_BILL_COPY.TITLE} · {projectName}
        </Typography>
        {canManage && current.id && (
          <Box sx={estimateStyles.headerActions}>
            <PurchaseBillDelete projectId={projectId} onDeleted={backToProject} />
          </Box>
        )}
      </Box>
      <PurchaseBillEditor
        boq={current}
        feedback={feedback}
        canEdit={canManage}
        canExport={canExport}
        projectId={projectId}
        key={current.revision}
        saving={save.isPending}
        projectName={projectName}
        exporting={exportBill.isPending}
        onExport={() => exportBill.mutate(current.revision)}
        onSave={lines => {
          exportBill.reset();
          save.mutate({ revision: current.revision, lines });
        }}
      />
      <PurchaseWorkspace
        projectId={projectId}
        canManageBoq={canManage}
        onUpdateBoqLine={updateLine}
        boqRevision={current.revision}
      />
    </Box>
  );
};

export default ProjectBoqPage;
