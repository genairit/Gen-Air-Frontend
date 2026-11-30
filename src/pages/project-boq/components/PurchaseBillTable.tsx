import type { FC } from "react";
import { Box } from "@mui/material";
import PurchaseBillLine from "./PurchaseBillLine";
import Button from "../../../components/Button/Button";
import purchaseStyles from "../purchase-bill.module.css";
import { PURCHASE_BILL_COPY } from "../../../constants/project-boq.constant";
import styles from "../../engineering-estimates/estimate-document.module.css";
import { newPurchaseBillLine } from "../../../utilities/purchase-bill-draft.utility";
import type { IPurchaseBillDraftLine } from "../../../interfaces/project-boq.interface";
import { BUTTON_VARIANTS } from "../../../components/Button/constants/button.constants";

interface IPurchaseBillTableProps {
  busy: boolean;
  lines: IPurchaseBillDraftLine[];
  onChange: (lines: IPurchaseBillDraftLine[]) => void;
}

const COLUMNS = [
  PURCHASE_BILL_COPY.MATERIAL,
  PURCHASE_BILL_COPY.SYSTEM,
  PURCHASE_BILL_COPY.COMPONENT,
  PURCHASE_BILL_COPY.QUANTITY,
  PURCHASE_BILL_COPY.UNIT_COST,
  PURCHASE_BILL_COPY.NOTES,
  PURCHASE_BILL_COPY.ACTIONS,
];

const PurchaseBillTable: FC<IPurchaseBillTableProps> = ({ busy, lines, onChange }) => {
  const update = (next: IPurchaseBillDraftLine): void =>
    onChange(lines.map(line => (line.key === next.key ? next : line)));
  const remove = (key: string): void => onChange(lines.filter(line => line.key !== key));
  const add = (): void => onChange([...lines, newPurchaseBillLine()]);

  return (
    <Box component="section" className={styles.editor} aria-label={PURCHASE_BILL_COPY.EDITOR_LABEL}>
      <Box className={styles.scroll}>
        <Box
          component="table"
          aria-label={PURCHASE_BILL_COPY.EDITOR_LABEL}
          className={`${styles.table} ${purchaseStyles.editorTable}`}
        >
          <Box component="thead">
            <Box component="tr">
              {COLUMNS.map(column => (
                <Box scope="col" key={column} component="th">
                  {column}
                </Box>
              ))}
            </Box>
          </Box>
          <Box component="tbody">
            {lines.map((line, index) => (
              <PurchaseBillLine
                busy={busy}
                line={line}
                index={index}
                key={line.key}
                onChange={update}
                onRemove={() => remove(line.key)}
              />
            ))}
          </Box>
        </Box>
      </Box>
      {lines.length === 0 && <Box component="p">{PURCHASE_BILL_COPY.EMPTY_TABLE}</Box>}
      <Box className={styles.actions}>
        <Button
          onClick={add}
          disabled={busy}
          text={PURCHASE_BILL_COPY.ADD_LINE}
          variant={BUTTON_VARIANTS.SECONDARY}
        />
      </Box>
    </Box>
  );
};

export default PurchaseBillTable;
