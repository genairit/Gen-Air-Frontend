import { Box } from "@mui/material";
import QuotationLine from "./QuotationLine";
import styles from "../quotation-items.module.css";
import QuotationDecimalInput from "./QuotationDecimalInput";
import QuotationLinkedControl from "./QuotationLinkedControl";
import { quotationLineMoney } from "../../../utilities/quotation.utility";
import { useFocusAddedInput } from "../../../hooks/focus-added-input.hook";
import { isCreditLine } from "../../../utilities/quotation-credit.utility";
import { isOptionLine } from "../../../utilities/quotation-document.utility";
import type { IQuotationLine } from "../../../interfaces/quotation.interface";
import { useState, type FC, type FocusEvent, type KeyboardEvent } from "react";
import { useDeveloperPercent } from "../../../contexts/quotation-pricing.context";
import { markAddedWords } from "../../../utilities/quotation-description.utility";
import { focusNextLineInput } from "../../../utilities/quotation-keyboard.utility";
import { quotationDecimalInput } from "../../../utilities/quotation-presentation.utility";
import { QUOTATION_NO_SELL, QUOTATION_NO_SELL_COPY } from "../../../constants/quotation.constant";

const OPTION_LINE_NOTE = "אופציה · כמות 0 – בהצעה יופיע רק מחיר ליחידה, לא נכנס לסה״כ";

interface IQuotationItemRowProps {
  readOnly: boolean;
  disabled: boolean;
  line: IQuotationLine;
  onRemove: () => void;
  focusQuantity: boolean;
  items: IQuotationLine[];
  onQuantityFocused: () => void;
  onChange: (next: IQuotationLine) => void;
}
const QuotationItemRow: FC<IQuotationItemRowProps> = ({
  line,
  items,
  readOnly,
  disabled,
  focusQuantity,
  onQuantityFocused,
  onRemove,
  onChange,
}) => {
  const [expanded, setExpanded] = useState(false);
  const quantityRef = useFocusAddedInput(focusQuantity, onQuantityFocused);
  const parent = line.parentItemId ? items.find(item => item.id === line.parentItemId) : null;
  const showFields = !readOnly && !expanded;
  const developerPercent = useDeveloperPercent();
  const amount = quotationLineMoney(line, developerPercent);
  const price = `${quotationDecimalInput(line.quotedPrice)} ₪`;
  const unitCount = quotationDecimalInput(line.quantity);
  const priceNeedsReview = !line.quotedPrice.trim() || Number(line.quotedPrice) === 0;
  const label = line.description || line.sku;
  const addedWords = markAddedWords(line.catalogueDescription, line.description, line.sku);
  const labelContent = addedWords
    ? addedWords.map((segment, index) =>
        segment.added ? (
          <Box key={index} component="strong">
            {segment.text}
          </Box>
        ) : (
          segment.text
        ),
      )
    : label;
  const details = [
    line.location,
    line.circuit && `מעגל ${line.circuit}`,
    parent && `בקר עבור ${parent.location || parent.sku}`,
    line.includesRemote && "כולל שלט",
    line.includesThermostat && "כולל טרמוסטט",
  ]
    .filter(Boolean)
    .join(" · ");
  const moveOnEnter = (event: KeyboardEvent<HTMLElement>): void => {
    const target = event.target;
    if (
      event.key !== "Enter" ||
      !(target instanceof HTMLInputElement) ||
      target.type !== "number"
    ) {
      return;
    }
    event.preventDefault();
    focusNextLineInput(target);
  };
  const selectNumberInput = (event: FocusEvent<HTMLElement>): void => {
    if (event.target instanceof HTMLInputElement && event.target.type === "number") {
      event.target.select();
    }
  };
  return (
    <>
      <Box
        component="tr"
        className={styles.item}
        onKeyDown={moveOnEnter}
        data-role={line.equipmentRole}
        onFocusCapture={selectNumberInput}
        data-missing-price={
          !readOnly &&
          ((priceNeedsReview && Number(line.quantity) > 0) ||
            line.catalogueStatus === QUOTATION_NO_SELL)
        }
      >
        <Box scope="row" component="th">
          {readOnly ? (
            <Box component="span">{labelContent}</Box>
          ) : (
            <Box
              type="button"
              component="button"
              disabled={disabled}
              aria-expanded={expanded}
              className={styles.itemAction}
              aria-label={`עריכת פריט ${label}`}
              onClick={() => setExpanded(!expanded)}
              aria-controls={`line-details-${line.id}`}
            >
              {labelContent}
              <Box component="span" aria-hidden="true">
                {expanded ? "▴" : "▾"}
              </Box>
            </Box>
          )}
          <Box component="small" className={styles.sku}>
            <Box dir="ltr" component="bdi">
              {line.sku}
            </Box>
          </Box>
          {isOptionLine(line) && <Box component="small">{OPTION_LINE_NOTE}</Box>}
          {details && <Box component="small">{details}</Box>}
          {line.capacityBtu && (
            <Box component="small">
              <Box dir="ltr" component="bdi" className={styles.capacity}>
                {line.capacityBtu.toLocaleString("he-IL")} BTU
              </Box>
            </Box>
          )}
          {line.requestedCapacityBtu && line.requestedCapacityBtu !== line.capacityBtu && (
            <Box component="small">
              קיבולת מבוקשת{" "}
              <Box dir="ltr" component="bdi">
                {line.requestedCapacityBtu.toLocaleString("he-IL")} BTU
              </Box>
            </Box>
          )}
        </Box>
        <Box component="td">
          {showFields && !parent ? (
            <QuotationDecimalInput
              caption=""
              type="number"
              step="0.0001"
              ref={quantityRef}
              disabled={disabled}
              value={line.quantity}
              label={`כמות (${line.unit})`}
              onChange={event => onChange({ ...line, quantity: event.target.value })}
            />
          ) : (
            <Box component="bdi">{unitCount}</Box>
          )}
          <Box component="small">{line.unit}</Box>
        </Box>
        <Box component="td">
          {showFields ? (
            <QuotationDecimalInput
              caption=""
              type="number"
              step="0.0001"
              label="מחיר ליחידה"
              disabled={disabled}
              value={line.quotedPrice}
              min={isCreditLine(line) ? undefined : "0"}
              onChange={event => onChange({ ...line, quotedPrice: event.target.value })}
            />
          ) : (
            <Box component="bdi">{price}</Box>
          )}
          {!readOnly && line.catalogueStatus === QUOTATION_NO_SELL && (
            <Box component="small">{QUOTATION_NO_SELL_COPY}</Box>
          )}
          {!readOnly && priceNeedsReview && <Box component="small">בדקו מחיר יחידה</Box>}
        </Box>
        <Box component="td" className={styles.amount}>
          <Box component="bdi">{amount}</Box>
        </Box>
      </Box>
      {!readOnly && expanded && (
        <Box component="tr" className={styles.details} id={`line-details-${line.id}`}>
          <Box colSpan={4} component="td">
            {parent ? (
              <QuotationLinkedControl
                line={line}
                items={items}
                disabled={disabled}
                onRemove={onRemove}
                onChange={onChange}
              />
            ) : (
              <QuotationLine
                line={line}
                items={items}
                disabled={disabled}
                onRemove={onRemove}
                onChange={onChange}
                focusQuantity={false}
                onQuantityFocused={onQuantityFocused}
              />
            )}
          </Box>
        </Box>
      )}
    </>
  );
};
export default QuotationItemRow;
