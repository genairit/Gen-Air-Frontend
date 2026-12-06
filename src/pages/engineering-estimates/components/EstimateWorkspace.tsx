import {
  useEstimateCommand,
  getEstimateCommandErrorMessage,
} from "../../../hooks/engineering-estimate.hook";

import {
  ESTIMATE_SCOPE_LABELS,
  ESTIMATE_STATUS_LABELS,
  ESTIMATE_WORKSPACE_TAB,
  ESTIMATE_WORKSPACE_TABS,
  ESTIMATE_NAME_MAX_LENGTH,
} from "../../../constants/engineering-estimate.constant";

import type {
  TEstimatePatch,
  IEngineeringEstimate,
} from "../../../interfaces/engineering-estimate.interface";

import { createPortal } from "react-dom";
import { Box, Typography } from "@mui/material";
import EstimateOutputs from "./EstimateOutputs";
import Chip from "../../../components/Chip/Chip";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import Tabs from "../../../components/Tabs/Tabs";
import EstimateQuestions from "./EstimateQuestions";
import EstimateQuantities from "./EstimateQuantities";
import EstimateScopeField from "./EstimateScopeField";
import { useState, useContext, type FC } from "react";
import Button from "../../../components/Button/Button";
import EstimateDriveExport from "./EstimateDriveExport";
import EstimateProjectPicker from "./EstimateProjectPicker";
import { TAB_MODES } from "../../../constants/tabs.constant";
import { useSessionUser } from "../../../store/session.store";
import { CHIP_SIZES } from "../../../constants/chip.constant";
import ImportedEstimateReview from "./ImportedEstimateReview";
import EstimateDraftNavigation from "./EstimateDraftNavigation";
import TextField from "../../../components/TextField/TextField";
import { useEstimateStyles } from "../engineering-estimates.style";
import GeneratedEstimateApproval from "./GeneratedEstimateApproval";
import { PERMISSIONS } from "../../../constants/permission.constant";
import { hasPermission } from "../../../utilities/permission.utility";
import InlineError from "../../../components/InlineError/InlineError";
import { validEstimateDraft } from "../../../utilities/estimate-draft.utility";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { ESTIMATE_TYPOGRAPHY } from "../../../styles/engineering-estimate-typography.style";
import { engineeringEstimateService } from "../../../services/engineering-estimate.service";
import { approveEngineeringEstimateAction } from "../../../actions/engineering-estimate.action";
import { WorkspaceToolbarContext } from "../../../components/ProjectWorkspace/WorkspaceToolbar.context";

interface IEstimateWorkspaceProps {
  canEdit: boolean;
  initialEditing?: boolean;
  canExportToDrive: boolean;
  estimate: IEngineeringEstimate;
}

const EstimateWorkspace: FC<IEstimateWorkspaceProps> = ({
  estimate,
  initialEditing = false,
  canEdit,
  canExportToDrive,
}) => {
  const user = useSessionUser();
  const styles = usePageStyles();
  const estimateStyles = useEstimateStyles();
  const toolbar = useContext(WorkspaceToolbarContext);
  const [activeTab, setActiveTab] = useState<string>(ESTIMATE_WORKSPACE_TAB.QUANTITIES);
  const [draft, setDraft] = useState(estimate);
  const [editing, setEditing] = useState(initialEditing);
  const [baseline, setBaseline] = useState(estimate);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [editingRow, setEditingRow] = useState<string | null>(null);
  const command = useEstimateCommand(estimate.id);
  const busy = command.isPending;
  const run = command.mutate;
  const dirty = editing && JSON.stringify(draft) !== JSON.stringify(baseline);
  if (editing && !dirty && baseline !== estimate) {
    setBaseline(estimate);
    setDraft(estimate);
  }
  const valid = Boolean(draft.name.trim()) && validEstimateDraft(draft.areas);
  const shown = editing ? draft : estimate;
  const startEditing = (): void => {
    setBaseline(estimate);
    setDraft(estimate);
    setEditing(true);
  };
  const finishEditing = (): void => {
    setEditing(false);
    setConfirmCancel(false);
  };
  const cancel = (): void => {
    if (dirty) {
      setConfirmCancel(true);
      return;
    }
    finishEditing();
  };
  const save = (): void => {
    if (!valid || busy) {
      return;
    }
    run(async (): Promise<void> => {
      await engineeringEstimateService.patch(estimate.id, {
        version: draft.version,
        name: draft.name.trim(),
        projectId: draft.projectId,
        scope: draft.scope,
        areas: draft.areas,
        questions: draft.questions,
      });
      finishEditing();
    });
  };
  const patch = (delta: Omit<TEstimatePatch, "version">): void => {
    setDraft({ ...draft, ...delta });
  };
  const editAction =
    canEdit && !editing ? (
      <Button disabled={busy} onClick={startEditing} text="עריכת כתב כמויות" />
    ) : null;
  const panels: Record<string, React.JSX.Element> = {
    [ESTIMATE_WORKSPACE_TAB.QUANTITIES]: (
      <EstimateQuantities
        busy={busy}
        estimate={shown}
        canEdit={canEdit && editing}
        onChange={(areas): void => patch({ areas })}
      />
    ),
    [ESTIMATE_WORKSPACE_TAB.WORKFLOW]: (
      <EstimateOutputs
        run={run}
        canEdit={canEdit}
        estimate={estimate}
        busy={busy || dirty}
        canBrowse={hasPermission(user, PERMISSIONS.DRIVE_READ)}
        canReadQuotation={hasPermission(user, PERMISSIONS.QUOTATIONS_READ)}
        canCreateQuotation={hasPermission(user, PERMISSIONS.QUOTATIONS_CREATE)}
        canExportQuotation={hasPermission(user, PERMISSIONS.QUOTATIONS_EXPORT)}
        canApprove={hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_APPROVE)}
      />
    ),
    [ESTIMATE_WORKSPACE_TAB.QUESTIONS]: (
      <EstimateQuestions
        busy={busy}
        questions={shown.questions}
        canEdit={canEdit && editing}
        onChange={(questions): void => patch({ questions })}
      />
    ),
  };

  if (estimate.importedRows) {
    return (
      <Box sx={styles.stack({ gap: "12px" })}>
        <GeneratedEstimateApproval
          busy={busy}
          estimate={estimate}
          dirty={editingRow !== null}
          canReadQuotation={hasPermission(user, PERMISSIONS.QUOTATIONS_READ)}
          canApprove={hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_APPROVE)}
          onApprove={() =>
            run(() => approveEngineeringEstimateAction(estimate.id, estimate.version))
          }
        />
        {command.isError && <InlineError message={getEstimateCommandErrorMessage(command.error)} />}
        <ImportedEstimateReview
          busy={busy}
          estimate={estimate}
          editingRow={editingRow}
          canEdit={canEdit && estimate.status === "draft"}
          onEdit={rowId => {
            command.reset();
            setEditingRow(rowId);
          }}
          onSave={(rowId, catalogueItemId, quantity) =>
            run(async () => {
              await engineeringEstimateService.reviewImportedRow(estimate.id, rowId, {
                version: estimate.version,
                catalogueItemId,
                quantity,
              });
              setEditingRow(null);
            })
          }
        />
      </Box>
    );
  }

  return (
    <Box sx={styles.stack({ gap: "12px" })}>
      {editing && (
        <Box sx={styles.spacedRow}>
          <Box sx={estimateStyles.details}>
            <Chip
              size={CHIP_SIZES.MEDIUM}
              sx={ESTIMATE_TYPOGRAPHY.status}
              label={ESTIMATE_STATUS_LABELS[estimate.status]}
            />
            <Typography component="span" sx={ESTIMATE_TYPOGRAPHY.status}>
              גרסה {estimate.version}
            </Typography>
            <Typography component="span" sx={ESTIMATE_TYPOGRAPHY.status}>
              {ESTIMATE_SCOPE_LABELS[estimate.scope]}
            </Typography>
          </Box>
        </Box>
      )}
      {canEdit && editing && (
        <Box>
          <Card gap="18px" padding="24px">
            <Typography component="h2" sx={ESTIMATE_TYPOGRAPHY.section}>
              פרטי כתב הכמויות
            </Typography>
            <Box sx={styles.grid({ minColumnWidth: 240, gap: "12px" })}>
              <Box sx={styles.stack({ gap: "8px" })}>
                <TextField
                  disabled={busy}
                  value={draft.name}
                  title="שם כתב הכמויות"
                  type={FIELD_TYPES.TEXT}
                  autoFocus={initialEditing}
                  onChange={name => patch({ name })}
                  maxLength={ESTIMATE_NAME_MAX_LENGTH}
                />
              </Box>
              <EstimateProjectPicker
                disabled={busy}
                value={draft.projectId}
                onChange={(projectId): void => patch({ projectId })}
              />
              <EstimateScopeField
                busy={busy}
                value={draft.scope}
                onChange={(scope): void => patch({ scope })}
              />
            </Box>
          </Card>
        </Box>
      )}
      {editAction &&
        (toolbar ? createPortal(editAction, toolbar) : <Box sx={styles.endRow}>{editAction}</Box>)}
      {canExportToDrive && (
        <EstimateDriveExport
          busy={busy}
          id={estimate.id}
          disabled={dirty}
          key={estimate.version}
          version={estimate.version}
          projectId={estimate.projectId}
        />
      )}
      {editing && (
        <Box sx={styles.row({ gap: "8px" })}>
          <Button
            onClick={save}
            isLoading={busy}
            text="שמירת שינויים"
            disabled={!valid || !dirty || busy}
          />
          <Button
            disabled={busy}
            onClick={cancel}
            text="ביטול עריכה"
            variant={BUTTON_VARIANTS.SECONDARY}
          />
          <Typography role="status">
            {dirty ? "שינויים שטרם נשמרו" : "כל השינויים נשמרו"}
          </Typography>
        </Box>
      )}
      {confirmCancel && (
        <Box role="alert">
          <Box component="p">לבטל את השינויים שטרם נשמרו?</Box>
          <Button text="המשך עריכה" onClick={() => setConfirmCancel(false)} />
          <Button text="ביטול השינויים" onClick={finishEditing} />
        </Box>
      )}
      {editing && estimate.version !== draft.version && (
        <Typography role="alert">
          הגרסה השמורה השתנתה. השינויים שלכם נשמרו בעורך. בטלו עריכה ופתחו את הגרסה המעודכנת לפני
          שמירה נוספת.
        </Typography>
      )}
      {estimate.generatedFromPlans && (
        <GeneratedEstimateApproval
          busy={busy}
          dirty={dirty}
          estimate={estimate}
          canReadQuotation={hasPermission(user, PERMISSIONS.QUOTATIONS_READ)}
          canApprove={hasPermission(user, PERMISSIONS.ENGINEERING_ESTIMATES_APPROVE)}
          onApprove={() =>
            run(() => approveEngineeringEstimateAction(estimate.id, estimate.version))
          }
        />
      )}
      <EstimateDraftNavigation pending={dirty} />
      <Tabs
        activeId={activeTab}
        mode={TAB_MODES.FILTER}
        onChange={setActiveTab}
        ariaLabel="תצוגת כתב הכמויות"
        items={ESTIMATE_WORKSPACE_TABS}
      />
      {busy && <Typography role="status">מעדכן את כתב הכמויות…</Typography>}
      {command.isError && <InlineError message={getEstimateCommandErrorMessage(command.error)} />}
      {panels[activeTab]}
    </Box>
  );
};

export default EstimateWorkspace;
