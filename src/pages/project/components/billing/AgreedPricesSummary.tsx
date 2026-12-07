import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import { formatMoney, getDifferenceLabel } from "../../../../utilities/project-billing.utility";
import type { IApiAgreedPricesSummary } from "../../../../interfaces/project-billing.interface";

interface IAgreedPricesSummaryProps {
  summary: IApiAgreedPricesSummary;
}

const AgreedPricesSummary: FC<IAgreedPricesSummaryProps> = ({ summary }) => {
  const styles = usePageStyles();

  if (summary.apartmentCount === 0) {
    return null;
  }

  const hasDifferenceTile = summary.difference !== null;
  const differenceIsAmount = summary.difference !== 0;

  return (
    <Box sx={styles.grid({ minColumnWidth: 160, gap: "10px" })}>
      <DetailTile value={String(summary.apartmentCount)} label={PROJECT_BILLING_COPY.APARTMENTS} />
      <DetailTile
        value={String(summary.pricedApartmentCount)}
        label={PROJECT_BILLING_COPY.PRICED_APARTMENTS}
      />
      <DetailTile isLtr value={formatMoney(summary.sum)} label={PROJECT_BILLING_COPY.PRICES_SUM} />
      {hasDifferenceTile && (
        <DetailTile
          isLtr={differenceIsAmount}
          value={getDifferenceLabel(summary.difference)}
          label={PROJECT_BILLING_COPY.PRICES_DIFFERENCE}
        />
      )}
    </Box>
  );
};

export default AgreedPricesSummary;
