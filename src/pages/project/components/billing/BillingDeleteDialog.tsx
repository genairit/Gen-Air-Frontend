import type { FC } from "react";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";

interface IBillingDeleteDialogProps {
  title: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

const BillingDeleteDialog: FC<IBillingDeleteDialogProps> = ({ title, onClose, onConfirm }) => (
  <GenericPopup
    open
    title={title}
    onClose={onClose}
    guidelines={PROJECT_BILLING_COPY.DELETE_CONFIRM}
    buttons={{
      primary: { text: PROJECT_BILLING_COPY.DELETE, onClick: onConfirm },
      secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
    }}
  />
);

export default BillingDeleteDialog;
