import {
  type TJennyWorkflow,
  requestedJennyWorkflow,
} from "../../../utilities/jenny-workflow.utility";

import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import Button from "../../../components/Button/Button";
import JennyApartmentPicker from "./JennyApartmentPicker";
import { useJennyChat } from "../../../hooks/jenny-chat.hook";
import { useSessionUser } from "../../../store/session.store";
import { useJennyDialog } from "../../../hooks/jenny-dialog.hook";
import { PERMISSIONS } from "../../../constants/permission.constant";
import InlineError from "../../../components/InlineError/InlineError";
import { hasPermission } from "../../../utilities/permission.utility";
import { getProjectKind, isAutomaticQuotationProject } from "../../../utilities/apartment.utility";
import { useProjectQuery } from "../../../hooks/queries/project.query";
import JennyChat from "../../../components/Jenny/components/JennyChat";
import { focusConnectedElement } from "../../../utilities/focus.utility";
import LoadingState from "../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import JennyDialog from "../../../components/Jenny/components/JennyDialog";
import JennyHeader from "../../../components/Jenny/components/JennyHeader";
import { createProjectJennyContext } from "../../../utilities/jenny.utility";
import { useThreadStyles } from "../../../components/Jenny/JennyThread.style";
import { useBoardPurchaseDraft } from "../../../hooks/board-purchase-draft.hook";
import BoardPurchaseJenny from "../../project-boq/components/BoardPurchaseJenny";
import EstimateProjectPicker from "../../engineering-estimates/components/EstimateProjectPicker";
import BoardEstimateWorkflow from "../../engineering-estimates/components/BoardEstimateWorkflow";

const BoardJenny = () => {
  const styles = useThreadStyles();
  const user = useSessionUser();
  const canBrowse = hasPermission(user, PERMISSIONS.DRIVE_READ);
  const canUseEstimates =
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_READ) &&
    hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_MANAGE);
  const canPurchase =
    hasPermission(user, PERMISSIONS.PROJECT_BOQ_READ) &&
    hasPermission(user, PERMISSIONS.PROJECT_BOQ_MANAGE);
  const dialog = useJennyDialog();
  const scopeRef = useRef<HTMLElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [apartmentId, setApartmentId] = useState<string | null>(null);
  const [workflow, setWorkflow] = useState<TJennyWorkflow>("chat");
  const [permissionError, setPermissionError] = useState(false);
  const purchaseDraft = useBoardPurchaseDraft(apartmentId ?? projectId);
  const parent = useProjectQuery(projectId);
  const apartment = useProjectQuery(apartmentId);
  const scoped = apartmentId ? apartment : parent;
  const project = scoped.data;
  const isBuilding = parent.data && getProjectKind(parent.data) === "building";
  const canEstimate = canUseEstimates && !!project && isAutomaticQuotationProject(project);
  const chat = useJennyChat(createProjectJennyContext(project?.id ?? ""));
  const activeWorkflow =
    (workflow === "estimate" && !canEstimate) || (workflow === "purchase" && !canPurchase)
      ? "chat"
      : workflow;
  const focusComposer = dialog.isOpen && activeWorkflow === "chat" && Boolean(project);

  useEffect(() => {
    if (focusComposer) focusConnectedElement(composerRef.current);
  }, [focusComposer]);

  const startNewChat = () => {
    purchaseDraft.reset();
    chat.startNewChat();
  };

  const resetScope = () => {
    startNewChat();
    setWorkflow("chat");
    setPermissionError(false);
  };

  const chooseProject = (id: string | null) => {
    resetScope();
    setProjectId(id);
    setApartmentId(null);
  };

  const chooseApartment = (id: string | null) => {
    resetScope();
    setApartmentId(id);
  };

  const sendDraft = async () => {
    const preferred = requestedJennyWorkflow(chat.draft);
    setPermissionError(false);
    if (preferred === "chat") {
      await chat.sendDraft();
      return;
    }
    if (preferred === "estimate" ? canEstimate : canPurchase) {
      chat.setDraft("");
      setWorkflow(preferred);
      return;
    }
    setPermissionError(true);
  };

  const workflowProps = {
    titleId: dialog.titleId,
    isFullScreen: dialog.isMobile,
    inputRef: scopeRef,
    onClose: dialog.close,
    projectId: project?.id ?? "",
    projectName: project?.name ?? "",
  };

  const scope = (
    <>
      <Box tabIndex={-1} ref={scopeRef} sx={{ display: "grid", gap: 1, p: 1.5 }}>
        <EstimateProjectPicker
          value={projectId}
          onChange={chooseProject}
          disabled={chat.isWaiting}
        />
        {isBuilding && projectId && (
          <JennyApartmentPicker
            key={projectId}
            buildingId={projectId}
            apartmentId={apartmentId}
            disabled={chat.isWaiting}
            onChange={chooseApartment}
          />
        )}
        {project && (
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {canEstimate && (
              <Button
                text="כתב כמויות"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => setWorkflow("estimate")}
              />
            )}
            {canPurchase && (
              <Button
                text="טיוטת רכש"
                size={BUTTON_SIZES.COMPACT}
                variant={BUTTON_VARIANTS.NEUTRAL}
                onClick={() => setWorkflow("purchase")}
              />
            )}
          </Box>
        )}
      </Box>
      {permissionError && <InlineError message="אין לך הרשאה לפעולה שביקשת." />}
    </>
  );

  return (
    <JennyDialog
      dialog={dialog}
      inputRef={activeWorkflow === "chat" && project ? composerRef : scopeRef}
    >
      {activeWorkflow !== "chat" && project ? (
        <>
          <Box sx={{ px: 1, pt: 1 }}>
            <Button
              text="חזרה לשיחה"
              size={BUTTON_SIZES.COMPACT}
              variant={BUTTON_VARIANTS.NEUTRAL}
              onClick={() => setWorkflow("chat")}
            />
          </Box>
          {activeWorkflow === "estimate" ? (
            <BoardEstimateWorkflow key={project.id} canBrowse={canBrowse} {...workflowProps} />
          ) : (
            <BoardPurchaseJenny key={project.id} purchaseDraft={purchaseDraft} {...workflowProps} />
          )}
        </>
      ) : (
        <>
          {project ? (
            <JennyChat
              scope={scope}
              inputRef={composerRef}
              onClose={dialog.close}
              titleId={dialog.titleId}
              canOpenSources={canBrowse}
              contextLabel={project.name}
              isFullScreen={dialog.isMobile}
              chat={{ ...chat, sendDraft, startNewChat }}
            />
          ) : (
            <>
              <JennyHeader
                hasMessages={false}
                onClose={dialog.close}
                canStartNewChat={false}
                onNewChat={dialog.close}
                titleId={dialog.titleId}
                contextLabel="בחירת תיק"
                isFullScreen={dialog.isMobile}
              />
              {scope}
              <Box sx={styles.thread}>
                {scoped.isError ? (
                  <InlineError message={getApiErrorMessage(scoped.error)} />
                ) : projectId ? (
                  <LoadingState label="טוען את התיק..." />
                ) : null}
              </Box>
            </>
          )}
        </>
      )}
    </JennyDialog>
  );
};

export default BoardJenny;
