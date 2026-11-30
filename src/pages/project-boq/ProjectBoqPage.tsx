import { useParams } from "react-router-dom";
import { usePageStyles } from "../page.style";
import PurchaseWorkspace from "./PurchaseWorkspace";
import { Box, Link, Typography } from "@mui/material";
import { useSessionUser } from "../../store/session.store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import PurchaseBillEditor from "./components/PurchaseBillEditor";
import { PERMISSIONS } from "../../constants/permission.constant";
import InlineError from "../../components/InlineError/InlineError";
import { hasPermission } from "../../utilities/permission.utility";
import { useProjectQuery } from "../../hooks/queries/project.query";
import LoadingState from "../../components/LoadingState/LoadingState";
import { projectBoqService } from "../../services/project-boq.service";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { PURCHASE_BILL_COPY } from "../../constants/project-boq.constant";
import type { IBoqLineEdit } from "../../interfaces/project-boq.interface";
import { usePurchaseBillSave, PURCHASE_BILL_QUERY_KEYS } from "./usePurchaseBillSave";
import { useEstimateStyles } from "../engineering-estimates/engineering-estimates.style";

const ProjectBoqPage = () => {
  const { projectId = "" } = useParams();
  const styles = usePageStyles();
  const estimateStyles = useEstimateStyles();
  const user = useSessionUser();
  const queryClient = useQueryClient();
  const canManage = hasPermission(user, PERMISSIONS.PROJECT_BOQ_MANAGE);
  const canExport = canManage && hasPermission(user, PERMISSIONS.DRIVE_UPLOAD);
  const project = useProjectQuery(projectId);
  const boq = useQuery({
    queryKey: PURCHASE_BILL_QUERY_KEYS.BILL(projectId),
    queryFn: () => projectBoqService.get(projectId),
    enabled: projectId.length > 0,
  });
  const save = usePurchaseBillSave(projectId, canExport);
  const current = boq.data;
  const projectName = project.data?.name ?? "";
  const saveLabel = canExport ? PURCHASE_BILL_COPY.SAVE : PURCHASE_BILL_COPY.SAVE_ONLY;

  const updateLine = async (lineId: string, edit: IBoqLineEdit): Promise<void> => {
    const updated = await projectBoqService.updateLine(projectId, lineId, edit);
    queryClient.setQueryData(PURCHASE_BILL_QUERY_KEYS.BILL(projectId), updated);
    await queryClient.invalidateQueries({
      queryKey: PURCHASE_BILL_QUERY_KEYS.WORKSPACE(projectId),
    });
  };

  const saveFeedback = (
    <>
      {save.isError && <InlineError message={getApiErrorMessage(save.error)} />}
      {save.data?.exportError && (
        <InlineError message={`${PURCHASE_BILL_COPY.EXPORT_FAILED} ${save.data.exportError}`} />
      )}
      {save.data?.exported && (
        <Typography role="status">
          {PURCHASE_BILL_COPY.EXPORTED}
          {" · "}
          <Link target="_blank" rel="noopener noreferrer" href={save.data.exported.fileUrl}>
            {PURCHASE_BILL_COPY.OPEN_FILE}
          </Link>
        </Typography>
      )}
      {save.isSuccess && !canExport && (
        <Typography role="status">{PURCHASE_BILL_COPY.SAVED}</Typography>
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
      </Box>
      <PurchaseBillEditor
        boq={current}
        canEdit={canManage}
        projectId={projectId}
        saveLabel={saveLabel}
        busy={save.isPending}
        key={current.revision}
        projectName={projectName}
        saveFeedback={saveFeedback}
        onSave={lines => save.mutate({ revision: current.revision, lines })}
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
