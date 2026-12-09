import type { FC } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import { formatMoney } from "../../../utilities/project-billing.utility";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { QUOTATION_STICKY_COPY } from "../../../constants/quotation.constant";
import { buildCustomerPath, buildProjectPath } from "../../../utilities/route.utility";

interface IQuotationStickyBarProps {
  quotation: IQuotation;
}

const BAR_SX = {
  zIndex: 6,
  gap: "14px",
  bottom: "10px",
  display: "flex",
  flexWrap: "wrap",
  padding: "12px 16px",
  position: "sticky",
  alignItems: "center",
  borderRadius: "18px",
  backgroundColor: "background.paper",
  border: "1px solid rgba(15, 27, 45, 0.12)",
  boxShadow: "0 8px 30px rgba(15, 27, 45, 0.12)",
} as const;

/** The prototype's bottom bar (qbar): who the quote is for, where it lives, and both totals, always in view. */
const QuotationStickyBar: FC<IQuotationStickyBarProps> = ({ quotation }) => (
  <Box sx={BAR_SX} component="aside" aria-label={QUOTATION_STICKY_COPY.LABEL}>
    {quotation.customerName && (
      <Link to={buildCustomerPath(quotation.customerId)}>{quotation.customerName}</Link>
    )}
    {quotation.primaryProject && (
      <Link to={buildProjectPath(quotation.primaryProject.id)}>
        {QUOTATION_STICKY_COPY.TO_PROJECT}
      </Link>
    )}
    <Box sx={{ flexGrow: 1, display: "flex", gap: "14px", alignItems: "baseline" }}>
      <Box component="span">{QUOTATION_STICKY_COPY.PRETAX}</Box>
      <Box component="b">{formatMoney(quotation.totals.pretax)}</Box>
      <Box component="span">{QUOTATION_STICKY_COPY.TOTAL}</Box>
      <Box component="b" sx={{ fontSize: "18px" }}>
        {formatMoney(quotation.totals.total)}
      </Box>
    </Box>
  </Box>
);

export default QuotationStickyBar;
