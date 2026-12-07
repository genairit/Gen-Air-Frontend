import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import Button from "../../../../components/Button/Button";
import AgreedPricesImportDialog from "./AgreedPricesImportDialog";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import NoticeBanner from "../../../../components/NoticeBanner/NoticeBanner";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { formatMoney, getDifferenceLabel } from "../../../../utilities/project-billing.utility";
import type { IApiAgreedPricesSummary } from "../../../../interfaces/project-billing.interface";
import { NOTICE_VARIANTS } from "../../../../vendor/smartbase/components/NoticeCard/constants/notice-card.constant";

interface IAgreedPricesSummaryProps {
  canEdit: boolean;
  projectId: string;
  summary: IApiAgreedPricesSummary;
}

const AgreedPricesSummary: FC<IAgreedPricesSummaryProps> = ({ summary, canEdit, projectId }) => {
  const styles = usePageStyles();
  const [isImporting, setIsImporting] = useState(false);

  if (summary.apartmentCount === 0) {
    return null;
  }

  const hasDifferenceTile = summary.difference !== null;
  const differenceIsAmount = summary.difference !== 0;
  const missingPrices = summary.apartmentCount - summary.pricedApartmentCount;
  const missingPricesTitle = `${missingPrices} ${PROJECT_BILLING_COPY.MISSING_PRICES}`;

  return (
    <Box sx={styles.stack({ gap: "10px" })}>
      {missingPrices > 0 && (
        <NoticeBanner title={missingPricesTitle} variant={NOTICE_VARIANTS.warning} />
      )}
      <Box sx={styles.grid({ minColumnWidth: 160, gap: "10px" })}>
        <DetailTile
          value={String(summary.apartmentCount)}
          label={PROJECT_BILLING_COPY.APARTMENTS}
        />
        <DetailTile
          value={String(summary.pricedApartmentCount)}
          label={PROJECT_BILLING_COPY.PRICED_APARTMENTS}
        />
        <DetailTile
          isLtr
          value={formatMoney(summary.sum)}
          label={PROJECT_BILLING_COPY.PRICES_SUM}
        />
        {hasDifferenceTile && (
          <DetailTile
            isLtr={differenceIsAmount}
            value={getDifferenceLabel(summary.difference)}
            label={PROJECT_BILLING_COPY.PRICES_DIFFERENCE}
          />
        )}
      </Box>
      {canEdit && (
        <Box sx={styles.endRow}>
          <Button
            variant={BUTTON_VARIANTS.NEUTRAL}
            onClick={() => setIsImporting(true)}
            text={PROJECT_BILLING_COPY.IMPORT_PRICES}
          />
        </Box>
      )}
      {isImporting && (
        <AgreedPricesImportDialog projectId={projectId} onClose={() => setIsImporting(false)} />
      )}
    </Box>
  );
};

export default AgreedPricesSummary;
