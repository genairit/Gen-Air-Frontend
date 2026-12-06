import {
  PURCHASE_BILL_COPY,
  PROJECT_BOQ_COST_PATTERN,
} from "../../../constants/project-boq.constant";

import {
  purchaseBillTotal,
  purchaseBillLineCost,
  purchaseBillUnitLabel,
  hasMissingPurchaseBillCost,
  purchaseBillPreviewQuantity,
} from "../../../utilities/purchase-bill-draft.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import purchaseStyles from "../purchase-bill.module.css";
import BrandLogo from "../../../components/BrandLogo/BrandLogo";
import { quotationMoney } from "../../../utilities/quotation.utility";
import styles from "../../engineering-estimates/estimate-document.module.css";
import type { IPurchaseBillDraftLine } from "../../../interfaces/project-boq.interface";

interface IPurchaseBillDocumentProps {
  projectName: string;
  lines: IPurchaseBillDraftLine[];
}

const lineCostLabel = (line: IPurchaseBillDraftLine): string => {
  const cost = purchaseBillLineCost(line);

  return cost === null ? "—" : quotationMoney(String(cost));
};

const unitCostLabel = (line: IPurchaseBillDraftLine): string => {
  if (line.estimatedUnitCost === "") {
    return PURCHASE_BILL_COPY.MISSING_COST;
  }

  if (!PROJECT_BOQ_COST_PATTERN.test(line.estimatedUnitCost)) {
    return "—";
  }

  return quotationMoney(line.estimatedUnitCost);
};

const PurchaseBillDocument: FC<IPurchaseBillDocumentProps> = ({ projectName, lines }) => {
  const missingCost = hasMissingPurchaseBillCost(lines);
  const totalLabel = missingCost ? PURCHASE_BILL_COPY.PARTIAL_TOTAL : PURCHASE_BILL_COPY.TOTAL;

  return (
    <Box
      dir="rtl"
      component="article"
      className={styles.sheet}
      aria-label={PURCHASE_BILL_COPY.PREVIEW_LABEL}
    >
      <Box component="header" className={styles.documentHeader}>
        <Box component="div">
          <Box component="h2">{PURCHASE_BILL_COPY.TITLE}</Box>
          <Box component="p">{projectName}</Box>
        </Box>
        <BrandLogo width="110px" />
      </Box>
      <Box component="div" className={styles.scroll}>
        <Box component="table" className={`${styles.table} ${styles.documentTable}`}>
          <Box component="thead">
            <Box component="tr">
              <Box scope="col" component="th">
                {PURCHASE_BILL_COPY.SYSTEM} · {PURCHASE_BILL_COPY.COMPONENT}
              </Box>
              <Box scope="col" component="th">
                {PURCHASE_BILL_COPY.MATERIAL}
              </Box>
              <Box scope="col" component="th">
                {PURCHASE_BILL_COPY.QUANTITY}
              </Box>
              <Box scope="col" component="th">
                {PURCHASE_BILL_COPY.UNIT_COST}
              </Box>
              <Box scope="col" component="th">
                {PURCHASE_BILL_COPY.LINE_TOTAL}
              </Box>
            </Box>
          </Box>
          <Box component="tbody">
            {lines.map(line => (
              <Box component="tr" key={line.key}>
                <Box component="td">
                  {line.systemTitle} · {line.componentTitle}
                </Box>
                <Box component="td">
                  <Box component="bdi">{line.materialCode}</Box> {line.materialName}
                </Box>
                <Box component="td" className={styles.number}>
                  <Box component="bdi">
                    {purchaseBillPreviewQuantity(line)} {purchaseBillUnitLabel(line.materialUnit)}
                  </Box>
                </Box>
                <Box
                  component="td"
                  className={`${styles.number} ${line.estimatedUnitCost ? "" : purchaseStyles.missing}`}
                >
                  {unitCostLabel(line)}
                </Box>
                <Box component="td" className={styles.number}>
                  {lineCostLabel(line)}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
      {lines.length === 0 && <Box component="p">{PURCHASE_BILL_COPY.EMPTY_PREVIEW}</Box>}
      <Box component="div" className={styles.total}>
        <Box component="span">{totalLabel}</Box>
        <Box component="bdi">{quotationMoney(purchaseBillTotal(lines))}</Box>
      </Box>
    </Box>
  );
};

export default PurchaseBillDocument;
