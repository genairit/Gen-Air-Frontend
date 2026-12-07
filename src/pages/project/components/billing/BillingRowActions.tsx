import type { FC } from "react";
import Button from "../../../../components/Button/Button";
import { PROJECT_BILLING_COPY } from "../../../../constants/project-billing.constant";
import { BUTTON_VARIANTS } from "../../../../components/Button/constants/button.constants";

interface IBillingRowActionsProps {
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

const BillingRowActions: FC<IBillingRowActionsProps> = ({ canEdit, onEdit, onDelete }) => {
  if (!canEdit) {
    return null;
  }

  return (
    <>
      <Button onClick={onEdit} text={PROJECT_BILLING_COPY.EDIT} variant={BUTTON_VARIANTS.NEUTRAL} />
      <Button
        onClick={onDelete}
        variant={BUTTON_VARIANTS.DANGER}
        text={PROJECT_BILLING_COPY.DELETE}
      />
    </>
  );
};

export default BillingRowActions;
