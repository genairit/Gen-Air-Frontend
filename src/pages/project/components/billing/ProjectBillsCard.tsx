import type { FC } from "react";
import { Box } from "@mui/material";
import BillingQueryState from "./BillingQueryState";
import BillingRowActions from "./BillingRowActions";
import ProjectBillDialog from "./ProjectBillDialog";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import Chip from "../../../../components/Chip/Chip";
import BillingDeleteDialog from "./BillingDeleteDialog";
import Button from "../../../../components/Button/Button";
import { ICON_NAMES } from "../../../../constants/icon.constant";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { useBillingDialogs } from "../../../../hooks/billing-dialogs.hook";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import type { IApiProjectBill } from "../../../../interfaces/project-billing.interface";
import { useProjectBillingQuery } from "../../../../hooks/queries/project-billing.query";
import { formatMoney, joinNonEmpty } from "../../../../utilities/project-billing.utility";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";
import { useDeleteBillMutation } from "../../../../hooks/mutations/project-billing.mutation";

interface IProjectBillsCardProps {
  canEdit: boolean;
  projectId: string;
}

const ProjectBillsCard: FC<IProjectBillsCardProps> = ({ projectId, canEdit }) => {
  const styles = usePageStyles();
  const dialogs = useBillingDialogs<IApiProjectBill>();
  const billingQuery = useProjectBillingQuery(projectId);
  const deleteMutation = useDeleteBillMutation(projectId);

  const bills = billingQuery.data?.bills ?? [];
  const summary = billingQuery.data?.summary ?? null;
  const isEmpty = billingQuery.isSuccess && bills.length === 0;
  const addButton = canEdit && (
    <Button
      icon={ICON_NAMES.ADD}
      onClick={dialogs.openCreate}
      variant={BUTTON_VARIANTS.NEUTRAL}
      text={PROJECT_BILLING_COPY.ADD_BILL}
    />
  );

  const confirmDelete = async () => {
    if (dialogs.deleted) {
      await deleteMutation.mutateAsync(dialogs.deleted.id);
    }
  };

  const renderBill = (bill: IApiProjectBill) => (
    <Box key={bill.id} sx={styles.row({ gap: "12px" })}>
      <Box component="b">{bill.details}</Box>
      <Chip label={bill.status} />
      <Box dir="ltr" component="span">
        {formatMoney(bill.submittedAmount)} / {formatMoney(bill.paidAmount)}
      </Box>
      <Box component="span" sx={styles.caption}>
        {joinNonEmpty([bill.billDate, bill.dealNo, bill.taxInvoiceNo, bill.receiptNo, bill.notes])}
      </Box>
      <BillingRowActions
        canEdit={canEdit}
        onEdit={() => dialogs.openEdit(bill)}
        onDelete={() => dialogs.openDelete(bill)}
      />
    </Box>
  );

  return (
    <Card gap="16px">
      <CardHeader
        action={addButton}
        icon={ICON_NAMES.INVOICE}
        title={PROJECT_BILLING_COPY.BILLS_TITLE}
      />
      <BillingQueryState error={billingQuery.error} isPending={billingQuery.isPending} />
      {summary && (
        <Box sx={styles.grid({ minColumnWidth: 160, gap: "12px" })}>
          <DetailTile
            isLtr
            value={formatMoney(summary.orderTotal)}
            label={PROJECT_BILLING_COPY.ORDERS_TOTAL}
          />
          <DetailTile
            isLtr
            value={formatMoney(summary.submitted)}
            label={PROJECT_BILLING_COPY.SUBMITTED}
          />
          <DetailTile isLtr value={formatMoney(summary.paid)} label={PROJECT_BILLING_COPY.PAID} />
          <DetailTile
            isLtr
            value={formatMoney(summary.balance)}
            label={PROJECT_BILLING_COPY.BALANCE}
          />
        </Box>
      )}
      {isEmpty && (
        <Box component="span" sx={styles.caption}>
          {PROJECT_BILLING_COPY.BILLS_EMPTY}
        </Box>
      )}
      {bills.map(renderBill)}
      {dialogs.isFormOpen && (
        <ProjectBillDialog
          bill={dialogs.edited}
          projectId={projectId}
          onClose={dialogs.closeForm}
        />
      )}
      {dialogs.deleted && (
        <BillingDeleteDialog
          onConfirm={confirmDelete}
          onClose={dialogs.closeDelete}
          title={PROJECT_BILLING_COPY.DELETE_BILL_TITLE}
        />
      )}
    </Card>
  );
};

export default ProjectBillsCard;
