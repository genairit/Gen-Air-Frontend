import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import type { IApiAgreedPricesSummary } from "../../../../interfaces/project-billing.interface";

interface IAgreedPricesSummaryProps {
  summary: IApiAgreedPricesSummary;
}

const AgreedPricesSummary: FC<IAgreedPricesSummaryProps> = ({ summary }) => {
  const styles = usePageStyles();
  const hasDifference = summary.difference !== null && summary.difference !== 0;
  const differenceValue = hasDifference
    ? formatMoney(summary.difference)
    : PROJECT_BILLING_COPY.PRICES_MATCH;

  if (summary.apartmentCount === 0) {
    return null;
  }

  return (
    <Box sx={styles.grid({ minColumnWidth: 160, gap: "10px" })}>
      <DetailTile value={String(summary.apartmentCount)} label={PROJECT_BILLING_COPY.APARTMENTS} />
      <DetailTile
        value={String(summary.pricedApartmentCount)}
        label={PROJECT_BILLING_COPY.PRICED_APARTMENTS}
      />
      <DetailTile isLtr value={formatMoney(summary.sum)} label={PROJECT_BILLING_COPY.PRICES_SUM} />
      {summary.difference !== null && (
        <DetailTile
          isLtr={hasDifference}
          value={differenceValue}
          label={PROJECT_BILLING_COPY.PRICES_DIFFERENCE}
        />
      )}
    </Box>
  );
};

export default AgreedPricesSummary;
