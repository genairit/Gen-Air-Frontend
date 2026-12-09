import { Box } from "@mui/material";
import { useState, type FC } from "react";
import Card from "../../../components/Card/Card";
import Button from "../../../components/Button/Button";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { SALE_TYPE_DETAILS } from "../../../constants/sale-type.constant";
import { QUOTATION_DETAILS_COPY } from "../../../constants/quotation.constant";
import {
  BUTTON_SIZES,
  BUTTON_VARIANTS,
} from "../../../components/Button/constants/button.constants";

interface IQuotationDetailsPanelProps {
  quotation: IQuotation;
}

const hasValue = (value: string | undefined) => Boolean(value) && Number(value) !== 0;

/** "פרטי הצעה": one line with the terms that shape the price; opens to the full list. */
const QuotationDetailsPanel: FC<IQuotationDetailsPanelProps> = ({ quotation }) => {
  const [open, setOpen] = useState(false);
  const sale = quotation.saleType ? SALE_TYPE_DETAILS[quotation.saleType] : null;
  const rows: [string, string][] = [
    [QUOTATION_DETAILS_COPY.PAYMENT, sale ? sale.name : QUOTATION_DETAILS_COPY.NONE],
    [
      QUOTATION_DETAILS_COPY.DISCOUNT,
      hasValue(quotation.discountPercent)
        ? `${quotation.discountPercent}%`
        : QUOTATION_DETAILS_COPY.NONE,
    ],
    [
      QUOTATION_DETAILS_COPY.DEVELOPER,
      hasValue(quotation.developerPercent)
        ? `${quotation.developerPercent}%`
        : QUOTATION_DETAILS_COPY.NONE,
    ],
    [QUOTATION_DETAILS_COPY.AGENT, quotation.salesAgentName ?? QUOTATION_DETAILS_COPY.NONE],
  ];
  const summary = rows.filter(([, value]) => value !== QUOTATION_DETAILS_COPY.NONE);

  return (
    <Card>
      <Box sx={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <Box component="b">{QUOTATION_DETAILS_COPY.TITLE}</Box>
        {!open && (
          <Box component="span">
            {summary.map(([label, value]) => `${label}: ${value}`).join(" · ")}
          </Box>
        )}
        <Button
          size={BUTTON_SIZES.COMPACT}
          onClick={() => setOpen(!open)}
          variant={BUTTON_VARIANTS.NEUTRAL}
          text={open ? QUOTATION_DETAILS_COPY.CLOSE : QUOTATION_DETAILS_COPY.OPEN}
        />
      </Box>
      {open && (
        <Box
          component="dl"
          sx={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 16px", margin: 0 }}
        >
          {rows.map(([label, value]) => (
            <Box key={label} sx={{ display: "contents" }}>
              <Box component="dt">{label}</Box>
              <Box component="dd" sx={{ margin: 0 }}>
                {value}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Card>
  );
};

export default QuotationDetailsPanel;
