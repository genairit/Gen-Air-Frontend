import {
  PROJECT_BILLING_COPY,
  BUILDING_DETAILS_FIELDS,
} from "../../../../constants/project-billing.constant";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import BillingQueryState from "./BillingQueryState";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Button from "../../../../components/Button/Button";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import BuildingDeveloperDetailsDialog from "./BuildingDeveloperDetailsDialog";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { useProjectDeveloperOrdersQuery } from "../../../../hooks/queries/project-billing.query";

interface IBuildingDeveloperDetailsCardProps {
  canEdit: boolean;
  projectId: string;
}

const BuildingDeveloperDetailsCard: FC<IBuildingDeveloperDetailsCardProps> = ({
  projectId,
  canEdit,
}) => {
  const styles = usePageStyles();
  const ordersQuery = useProjectDeveloperOrdersQuery(projectId);
  const [isEditing, setIsEditing] = useState(false);

  const details = ordersQuery.data?.details ?? null;
  const notSet = PROJECT_BILLING_COPY.NOT_SET;
  const profitPct = details?.profitPct ? `${details.profitPct}%` : notSet;
  const editButton = canEdit && details && (
    <Button
      variant={BUTTON_VARIANTS.NEUTRAL}
      onClick={() => setIsEditing(true)}
      text={PROJECT_BILLING_COPY.EDIT_DETAILS}
    />
  );

  return (
    <Card gap="16px">
      <CardHeader
        action={editButton}
        icon={ICON_NAMES.INVOICE}
        title={PROJECT_BILLING_COPY.DETAILS_TITLE}
      />
      <BillingQueryState error={ordersQuery.error} isPending={ordersQuery.isPending} />
      {details && (
        <Box sx={styles.grid({ minColumnWidth: 200, gap: "10px" })}>
          <DetailTile isLtr value={profitPct} label={BUILDING_DETAILS_FIELDS.PROFIT_PCT} />
          <DetailTile
            value={details.paymentTerms ?? notSet}
            label={BUILDING_DETAILS_FIELDS.PAYMENT_TERMS}
          />
          <DetailTile
            value={details.retentionTerms ?? notSet}
            label={BUILDING_DETAILS_FIELDS.RETENTION_TERMS}
          />
          <DetailTile
            value={details.insuranceTerms ?? notSet}
            label={BUILDING_DETAILS_FIELDS.INSURANCE_TERMS}
          />
          <DetailTile
            href={details.tenantSheetUrl}
            label={BUILDING_DETAILS_FIELDS.TENANT_SHEET}
            value={details.tenantSheetUrl ? BUILDING_DETAILS_FIELDS.OPEN_SHEET : notSet}
          />
        </Box>
      )}
      {isEditing && details && (
        <BuildingDeveloperDetailsDialog
          details={details}
          projectId={projectId}
          onClose={() => setIsEditing(false)}
        />
      )}
    </Card>
  );
};

export default BuildingDeveloperDetailsCard;
