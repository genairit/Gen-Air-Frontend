import type { FC } from "react";
import { Box } from "@mui/material";
import BillingItemCard from "./BillingItemCard";
import BillingQueryState from "./BillingQueryState";
import BillingRowActions from "./BillingRowActions";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import AgreedPricesSummary from "./AgreedPricesSummary";
import BillingDeleteDialog from "./BillingDeleteDialog";
import DeveloperOrderDialog from "./DeveloperOrderDialog";
import Button from "../../../../components/Button/Button";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { useBillingDialogs } from "../../../../hooks/billing-dialogs.hook";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import { formatMoney, joinNonEmpty } from "../../../../utilities/project-billing.utility";
import type { IApiDeveloperOrder } from "../../../../interfaces/project-billing.interface";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { useProjectDeveloperOrdersQuery } from "../../../../hooks/queries/project-billing.query";
import { useDeleteDeveloperOrderMutation } from "../../../../hooks/mutations/project-billing.mutation";

interface IDeveloperOrdersCardProps {
  canEdit: boolean;
  projectId: string;
}

const DeveloperOrdersCard: FC<IDeveloperOrdersCardProps> = ({ projectId, canEdit }) => {
  const styles = usePageStyles();
  const dialogs = useBillingDialogs<IApiDeveloperOrder>();
  const ordersQuery = useProjectDeveloperOrdersQuery(projectId);
  const deleteMutation = useDeleteDeveloperOrderMutation(projectId);

  const orders = ordersQuery.data?.orders ?? [];
  const total = ordersQuery.data?.total ?? null;
  const agreedPrices = ordersQuery.data?.agreedPrices ?? null;
  const isEmpty = ordersQuery.isSuccess && orders.length === 0;
  const hasSeveralOrders = orders.length > 1;
  const addButton = canEdit && (
    <Button
      icon={ICON_NAMES.ADD}
      onClick={dialogs.openCreate}
      variant={BUTTON_VARIANTS.NEUTRAL}
      text={PROJECT_BILLING_COPY.ADD_ORDER}
    />
  );

  const confirmDelete = async () => {
    if (dialogs.deleted) {
      await deleteMutation.mutateAsync(dialogs.deleted.id);
    }
  };

  const renderOrder = (order: IApiDeveloperOrder) => (
    <BillingItemCard
      key={order.id}
      title={<Box component="bdi">{formatMoney(order.amount)}</Box>}
      meta={joinNonEmpty([order.reference, order.orderDate, order.notes])}
      badge={order.isMain && <Chip label={PROJECT_BILLING_COPY.MAIN_ORDER} />}
      actions={
        <BillingRowActions
          canEdit={canEdit}
          onEdit={() => dialogs.openEdit(order)}
          onDelete={() => dialogs.openDelete(order)}
        />
      }
    />
  );

  return (
    <Card gap="16px">
      <CardHeader
        action={addButton}
        icon={ICON_NAMES.INVOICE}
        title={PROJECT_BILLING_COPY.ORDERS_TITLE}
      />
      <BillingQueryState error={ordersQuery.error} isPending={ordersQuery.isPending} />
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_BILLING_COPY.ORDERS_EMPTY}
        </Box>
      )}
      {agreedPrices && (
        <AgreedPricesSummary canEdit={canEdit} projectId={projectId} summary={agreedPrices} />
      )}
      {orders.length > 0 && (
        <Box sx={styles.stack({ gap: "10px" })}>
          {hasSeveralOrders && (
            <DetailTile
              isLtr
              value={formatMoney(total)}
              label={PROJECT_BILLING_COPY.ORDERS_TOTAL}
            />
          )}
          {orders.map(renderOrder)}
        </Box>
      )}
      {dialogs.isFormOpen && (
        <DeveloperOrderDialog
          projectId={projectId}
          order={dialogs.edited}
          onClose={dialogs.closeForm}
          hasOrders={orders.length > 0}
        />
      )}
      {dialogs.deleted && (
        <BillingDeleteDialog
          onConfirm={confirmDelete}
          onClose={dialogs.closeDelete}
          title={PROJECT_BILLING_COPY.DELETE_ORDER_TITLE}
        />
      )}
    </Card>
  );
};

export default DeveloperOrdersCard;
