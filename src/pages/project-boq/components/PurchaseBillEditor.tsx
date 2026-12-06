import {
  PURCHASE_BILL_COPY,
  PURCHASE_BILL_JENNY_COPY,
  PURCHASE_BILL_QUERY_KEYS,
} from "../../../constants/project-boq.constant";

import type {
  IProjectBoq,
  IPurchaseBillDraftLine,
  IPurchaseBillJennyDraft,
} from "../../../interfaces/project-boq.interface";

import {
  fromJennyLines,
  isPurchaseBillDirty,
  isValidPurchaseBill,
  toPurchaseBillDraft,
  hasFractionalPurchaseBillCount,
} from "../../../utilities/purchase-bill-draft.utility";

import {
  ESTIMATE_DOCUMENT_PANEL,
  ESTIMATE_DOCUMENT_PANELS,
} from "../../../constants/engineering-estimate.constant";

import { Box } from "@mui/material";
import { useLocation } from "react-router-dom";
import Tabs from "../../../components/Tabs/Tabs";
import PurchaseBillTable from "./PurchaseBillTable";
import { useQueryClient } from "@tanstack/react-query";
import Button from "../../../components/Button/Button";
import purchaseStyles from "../purchase-bill.module.css";
import PurchaseBillDocument from "./PurchaseBillDocument";
import { useEffect, useState, type FC, type ReactNode } from "react";
import styles from "../../engineering-estimates/estimate-document.module.css";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import type { AuthorizationContext } from "../../../managers/authorization-context.manager";
import EstimateDraftNavigation from "../../engineering-estimates/components/EstimateDraftNavigation";

interface IJennyHandoff {
  revision: number;
  id: string | null;
  draft: IPurchaseBillJennyDraft;
  authorization: AuthorizationContext;
}
interface IPurchaseBillEditorProps {
  saving: boolean;
  canEdit: boolean;
  boq: IProjectBoq;
  projectId: string;
  exporting: boolean;
  canExport: boolean;
  feedback: ReactNode;
  projectName: string;
  onExport: () => void;
  onSave: (lines: IPurchaseBillDraftLine[]) => void;
}

const panelClass = (panel: string, current: string): string =>
  panel === current ? "" : styles.hidden;

const PurchaseBillEditor: FC<IPurchaseBillEditorProps> = ({
  boq,
  saving,
  canEdit,
  feedback,
  exporting,
  canExport,
  projectId,
  projectName,
  onSave,
  onExport,
}) => {
  const saved = toPurchaseBillDraft(boq.lines);
  const [panel, setPanel] = useState<string>(ESTIMATE_DOCUMENT_PANEL.EDITOR);
  const client = useQueryClient();
  const location = useLocation();
  const ticket: unknown = location.state?.purchaseJennyTicket;
  const [handoff] = useState(() =>
    typeof ticket === "string" && canEdit
      ? client.getQueryData<IJennyHandoff>(PURCHASE_BILL_QUERY_KEYS.JENNY_DRAFT(projectId, ticket))
      : undefined,
  );
  const currentHandoff = handoff?.authorization.isCurrent() ? handoff : undefined;
  const matchesBill = currentHandoff?.id === boq.id && currentHandoff?.revision === boq.revision;
  const [lines, setLines] = useState<IPurchaseBillDraftLine[]>(() =>
    currentHandoff && matchesBill ? fromJennyLines(currentHandoff.draft.lines, saved) : saved,
  );
  useEffect(() => {
    if (typeof ticket === "string")
      client.removeQueries({
        queryKey: PURCHASE_BILL_QUERY_KEYS.JENNY_DRAFT(projectId, ticket),
        exact: true,
      });
  }, [client, ticket, projectId]);
  const dirty = isPurchaseBillDirty(lines, saved);
  const valid = isValidPurchaseBill(lines);
  const statusText = dirty ? PURCHASE_BILL_COPY.DIRTY : PURCHASE_BILL_COPY.CLEAN;
  const busy = saving || exporting;
  const canSave = valid && dirty && !busy;
  const hasSavedLines = boq.revision > 0 && boq.lines.length > 0;
  const hasFractionalCount = lines.some(line =>
    hasFractionalPurchaseBillCount(line.materialUnit, line.requiredQuantity),
  );
  const canStartExport = hasSavedLines && !dirty && !busy && !hasFractionalCount;

  if (!canEdit) {
    return <PurchaseBillDocument lines={saved} projectName={projectName} />;
  }

  return (
    <Box component="section" sx={{ display: "grid", gap: "12px" }}>
      <Box component="div" className={purchaseStyles.status}>
        <Button
          isLoading={saving}
          disabled={!canSave}
          onClick={() => onSave(lines)}
          text={PURCHASE_BILL_COPY.SAVE}
        />
        {canExport && (
          <Button
            onClick={onExport}
            isLoading={exporting}
            disabled={!canStartExport}
            variant={BUTTON_VARIANTS.SECONDARY}
            text={exporting ? PURCHASE_BILL_COPY.EXPORTING : PURCHASE_BILL_COPY.EXPORT}
          />
        )}
        <Box role="status" component="span">
          {statusText}
        </Box>
        {canExport && dirty && (
          <Box role="note" component="span">
            {PURCHASE_BILL_COPY.EXPORT_SAVE_FIRST}
          </Box>
        )}
        {!valid && (
          <Box role="alert" component="span" className={purchaseStyles.missing}>
            {PURCHASE_BILL_COPY.INVALID}
          </Box>
        )}
      </Box>
      {currentHandoff && !matchesBill && (
        <Box role="alert">{PURCHASE_BILL_JENNY_COPY.BILL_CHANGED}</Box>
      )}
      {feedback}
      <EstimateDraftNavigation pending={dirty} />
      <Box component="div" className={styles.mobileTabs}>
        <Tabs
          activeId={panel}
          onChange={setPanel}
          items={ESTIMATE_DOCUMENT_PANELS}
          ariaLabel={PURCHASE_BILL_COPY.PANELS_LABEL}
        />
      </Box>
      <Box className={`${styles.layout} ${purchaseStyles.layout}`}>
        <Box component="div" className={panelClass(ESTIMATE_DOCUMENT_PANEL.EDITOR, panel)}>
          <PurchaseBillTable busy={busy} lines={lines} onChange={setLines} />
        </Box>
        <Box component="div" className={panelClass(ESTIMATE_DOCUMENT_PANEL.PREVIEW, panel)}>
          <PurchaseBillDocument lines={lines} projectName={projectName} />
        </Box>
      </Box>
    </Box>
  );
};

export default PurchaseBillEditor;
