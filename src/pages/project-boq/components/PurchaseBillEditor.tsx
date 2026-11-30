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
} from "../../../utilities/purchase-bill-draft.utility";

import {
  ESTIMATE_DOCUMENT_PANEL,
  ESTIMATE_DOCUMENT_PANELS,
} from "../../../constants/engineering-estimate.constant";

import { Box } from "@mui/material";
import Tabs from "../../../components/Tabs/Tabs";
import PurchaseBillTable from "./PurchaseBillTable";
import PurchaseBillJenny from "./PurchaseBillJenny";
import Button from "../../../components/Button/Button";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";
import purchaseStyles from "../purchase-bill.module.css";
import { useState, type FC, type ReactNode } from "react";
import PurchaseBillDocument from "./PurchaseBillDocument";
import { PURCHASE_BILL_COPY } from "../../../constants/project-boq.constant";
import styles from "../../engineering-estimates/estimate-document.module.css";
import EstimateDraftNavigation from "../../engineering-estimates/components/EstimateDraftNavigation";

interface IPurchaseBillEditorProps {
  saving: boolean;
  canEdit: boolean;
  boq: IProjectBoq;
  exporting: boolean;
  canExport: boolean;
  projectId: string;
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
  const [lines, setLines] = useState<IPurchaseBillDraftLine[]>(saved);
  const dirty = isPurchaseBillDirty(lines, saved);
  const valid = isValidPurchaseBill(lines);
  const hasLines = lines.length > 0;
  const statusText = dirty ? PURCHASE_BILL_COPY.DIRTY : PURCHASE_BILL_COPY.CLEAN;
  const busy = saving || exporting;
  const canSave = valid && dirty && !busy;
  const hasSavedLines = boq.revision > 0 && boq.lines.length > 0;
  const canStartExport = hasSavedLines && !dirty && !busy;

  const fillFromJenny = (draft: IPurchaseBillJennyDraft): void => {
    if (draft.lines.length === 0) {
      return;
    }

    setLines(fromJennyLines(draft.lines, lines));
  };

  if (!canEdit) {
    return <PurchaseBillDocument lines={saved} projectName={projectName} />;
  }

  return (
    <Box component="section" sx={{ display: "grid", gap: "12px" }}>
      <Box component="div" className={purchaseStyles.status}>
        <Button
          isLoading={saving}
          disabled={!canSave}
          text={PURCHASE_BILL_COPY.SAVE}
          onClick={() => onSave(lines)}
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
      <PurchaseBillJenny
        hasLines={hasLines}
        projectId={projectId}
        onFill={fillFromJenny}
        projectName={projectName}
      />
    </Box>
  );
};

export default PurchaseBillEditor;
