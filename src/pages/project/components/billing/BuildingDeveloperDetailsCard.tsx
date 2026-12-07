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
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import { toBuildingDetailTiles } from "../../../../utilities/project-billing.utility";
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
  const canEditDetails = canEdit && details !== null;
  const isDialogOpen = isEditing && details !== null;
  const tiles = details ? toBuildingDetailTiles(details) : [];
  const editButton = canEditDetails && (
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
      {tiles.length > 0 && (
        <Box sx={styles.grid({ minColumnWidth: 200, gap: "10px" })}>
          {tiles.map(tile => (
            <DetailTile
              key={tile.label}
              href={tile.href}
              isLtr={tile.isLtr}
              value={tile.value}
              label={tile.label}
            />
          ))}
        </Box>
      )}
      {isDialogOpen && details && (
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
