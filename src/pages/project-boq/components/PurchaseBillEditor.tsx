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
import purchaseStyles from "../purchase-bill.module.css";
import { useState, type FC, type ReactNode } from "react";
import PurchaseBillDocument from "./PurchaseBillDocument";
import { PURCHASE_BILL_COPY } from "../../../constants/project-boq.constant";
import styles from "../../engineering-estimates/estimate-document.module.css";
import EstimateDraftNavigation from "../../engineering-estimates/components/EstimateDraftNavigation";

interface IPurchaseBillEditorProps {
  busy: boolean;
  canEdit: boolean;
  boq: IProjectBoq;
  projectId: string;
  saveLabel: string;
  projectName: string;
  saveFeedback: ReactNode;
  onSave: (lines: IPurchaseBillDraftLine[]) => void;
}

const panelClass = (panel: string, current: string): string =>
  panel === current ? "" : styles.hidden;

const PurchaseBillEditor: FC<IPurchaseBillEditorProps> = ({
  busy,
  boq,
  canEdit,
  projectId,
  saveLabel,
  projectName,
  saveFeedback,
  onSave,
}) => {
  const saved = toPurchaseBillDraft(boq.lines);
  const [panel, setPanel] = useState<string>(ESTIMATE_DOCUMENT_PANEL.EDITOR);
  const [lines, setLines] = useState<IPurchaseBillDraftLine[]>(saved);
  const dirty = isPurchaseBillDirty(lines, saved);
  const valid = isValidPurchaseBill(lines);
  const hasLines = lines.length > 0;
  const statusText = dirty ? PURCHASE_BILL_COPY.DIRTY : PURCHASE_BILL_COPY.CLEAN;
  const canSave = valid && hasLines && !busy && (dirty || boq.revision > 0);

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
          text={saveLabel}
          isLoading={busy}
          disabled={!canSave}
          onClick={() => onSave(lines)}
        />
        <Box role="status" component="span">
          {statusText}
        </Box>
        {!valid && (
          <Box role="alert" component="span" className={purchaseStyles.missing}>
            {PURCHASE_BILL_COPY.INVALID}
          </Box>
        )}
      </Box>
      {saveFeedback}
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
