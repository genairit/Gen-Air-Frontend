import {
  getMoneyAmountError,
  toDeveloperOrderInput,
  isDeveloperOrderValid,
  toDeveloperOrderValues,
  toEmptyDeveloperOrderValues,
} from "../../../../utilities/project-billing.utility";

import {
  PROJECT_BILLING_COPY,
  DEVELOPER_ORDER_FIELDS,
} from "../../../../constants/project-billing.constant";

import type {
  IApiDeveloperOrder,
  IDeveloperOrderFormValues,
} from "../../../../interfaces/project-billing.interface";

import {
  useCreateDeveloperOrderMutation,
  useUpdateDeveloperOrderMutation,
} from "../../../../hooks/mutations/project-billing.mutation";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import CheckBox from "../../../../components/CheckBox/CheckBox";
import TextField from "../../../../components/TextField/TextField";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { toErrorValidator } from "../../../../utilities/field-feedback.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IDeveloperOrderDialogProps {
  projectId: string;
  hasOrders: boolean;
  onClose: () => void;
  order: IApiDeveloperOrder | null;
}

const DeveloperOrderDialog: FC<IDeveloperOrderDialogProps> = ({
  order,
  onClose,
  projectId,
  hasOrders,
}) => {
  const styles = usePageStyles();
  const createMutation = useCreateDeveloperOrderMutation(projectId);
  const updateMutation = useUpdateDeveloperOrderMutation(projectId);
  const [values, setValues] = useState<IDeveloperOrderFormValues>(
    order ? toDeveloperOrderValues(order) : toEmptyDeveloperOrderValues(hasOrders),
  );
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);

  const amountError = getMoneyAmountError({
    isSubmitAttempted,
    isRequired: true,
    amount: values.amount,
  });
  const isMainLocked = order?.isMain === true;
  const change = (changes: Partial<IDeveloperOrderFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const save = async () => {
    if (!isDeveloperOrderValid(values)) {
      setIsSubmitAttempted(true);
      throw new Error(PROJECT_BILLING_COPY.INVALID_AMOUNT);
    }
    const input = toDeveloperOrderInput(values);
    if (order === null) {
      await createMutation.mutateAsync(input);
      return;
    }
    await updateMutation.mutateAsync({ orderId: order.id, input });
  };

  return (
    <GenericPopup
      open
      onClose={onClose}
      title={PROJECT_BILLING_COPY.ORDERS_TITLE}
      buttons={{
        primary: { text: PROJECT_BILLING_COPY.SAVE, onClick: save },
        secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.grid({ minColumnWidth: 220, gap: "14px" })}>
          <TextField
            isLtr
            isRequired
            id="developer-order-amount"
            type={FIELD_TYPES.TEXT}
            value={values.amount}
            title={DEVELOPER_ORDER_FIELDS.AMOUNT}
            validator={toErrorValidator(amountError)}
            onChange={nextAmount => change({ amount: nextAmount })}
          />
          <TextField
            id="developer-order-date"
            type={FIELD_TYPES.DATE}
            value={values.orderDate}
            title={DEVELOPER_ORDER_FIELDS.DATE}
            onChange={orderDate => change({ orderDate })}
          />
          <TextField
            isLtr
            id="developer-order-reference"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.reference}
            title={DEVELOPER_ORDER_FIELDS.REFERENCE}
            onChange={reference => change({ reference })}
          />
          <TextField
            id="developer-order-notes"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.notes}
            title={DEVELOPER_ORDER_FIELDS.NOTES}
            onChange={notes => change({ notes })}
          />
          <CheckBox
            value={values.isMain}
            disabled={isMainLocked}
            text={DEVELOPER_ORDER_FIELDS.IS_MAIN}
            onChange={isMain => change({ isMain })}
          />
        </Box>
      }
    />
  );
};

export default DeveloperOrderDialog;
