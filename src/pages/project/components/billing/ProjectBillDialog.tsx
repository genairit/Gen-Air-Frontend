import {
  toBillInput,
  isBillValid,
  toBillValues,
  isBillStatus,
  toEmptyBillValues,
  getMoneyAmountError,
} from "../../../../utilities/project-billing.utility";

import {
  BILL_FIELDS,
  BILL_STATUS_OPTIONS,
  PROJECT_BILLING_COPY,
} from "../../../../constants/project-billing.constant";

import type {
  IBillFormValues,
  IApiProjectBill,
} from "../../../../interfaces/project-billing.interface";

import {
  useCreateBillMutation,
  useUpdateBillMutation,
} from "../../../../hooks/mutations/project-billing.mutation";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import TextField from "../../../../components/TextField/TextField";
import Autocomplete from "../../../../components/Autocomplete/Autocomplete";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { toErrorValidator } from "../../../../utilities/field-feedback.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";

interface IProjectBillDialogProps {
  projectId: string;
  onClose: () => void;
  bill: IApiProjectBill | null;
}

const ProjectBillDialog: FC<IProjectBillDialogProps> = ({ bill, onClose, projectId }) => {
  const styles = usePageStyles();
  const createMutation = useCreateBillMutation(projectId);
  const updateMutation = useUpdateBillMutation(projectId);
  const [values, setValues] = useState<IBillFormValues>(
    bill ? toBillValues(bill) : toEmptyBillValues(),
  );
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);

  const change = (changes: Partial<IBillFormValues>) =>
    setValues(current => ({ ...current, ...changes }));
  const amountError = (amount: string) =>
    getMoneyAmountError({ amount, isSubmitAttempted, isRequired: false });
  const changeStatus = (status: string | null) => {
    if (isBillStatus(status)) {
      change({ status });
    }
  };

  const save = async () => {
    if (!isBillValid(values)) {
      setIsSubmitAttempted(true);
      throw new Error(PROJECT_BILLING_COPY.INVALID_AMOUNT);
    }
    const input = toBillInput(values);
    if (bill === null) {
      await createMutation.mutateAsync(input);
      return;
    }
    await updateMutation.mutateAsync({ billId: bill.id, input });
  };

  return (
    <GenericPopup
      open
      maxWidth="md"
      onClose={onClose}
      title={PROJECT_BILLING_COPY.BILLS_TITLE}
      buttons={{
        primary: { text: PROJECT_BILLING_COPY.SAVE, onClick: save },
        secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.grid({ minColumnWidth: 220, gap: "14px" })}>
          <TextField
            isRequired
            id="bill-details"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.details}
            title={BILL_FIELDS.DETAILS}
            onChange={details => change({ details })}
          />
          <TextField
            id="bill-date"
            type={FIELD_TYPES.DATE}
            value={values.billDate}
            title={BILL_FIELDS.DATE}
            onChange={billDate => change({ billDate })}
          />
          <TextField
            isLtr
            id="bill-submitted"
            type={FIELD_TYPES.TEXT}
            value={values.submittedAmount}
            title={BILL_FIELDS.SUBMITTED}
            validator={toErrorValidator(amountError(values.submittedAmount))}
            onChange={submittedAmount => change({ submittedAmount })}
          />
          <TextField
            isLtr
            id="bill-paid"
            type={FIELD_TYPES.TEXT}
            value={values.paidAmount}
            title={BILL_FIELDS.PAID}
            validator={toErrorValidator(amountError(values.paidAmount))}
            onChange={paidAmount => change({ paidAmount })}
          />
          <Autocomplete
            isAutocomplete={false}
            value={values.status}
            title={BILL_FIELDS.STATUS}
            items={BILL_STATUS_OPTIONS}
            onChange={changeStatus}
          />
          <TextField
            id="bill-approved-at"
            type={FIELD_TYPES.DATE}
            value={values.approvedAt}
            title={BILL_FIELDS.APPROVED_AT}
            onChange={approvedAt => change({ approvedAt })}
          />
          <TextField
            id="bill-paid-at"
            type={FIELD_TYPES.DATE}
            value={values.paidAt}
            title={BILL_FIELDS.PAID_AT}
            onChange={paidAt => change({ paidAt })}
          />
          <TextField
            isLtr
            id="bill-deal-no"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.dealNo}
            title={BILL_FIELDS.DEAL_NO}
            onChange={dealNo => change({ dealNo })}
          />
          <TextField
            isLtr
            id="bill-tax-invoice"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.taxInvoiceNo}
            title={BILL_FIELDS.TAX_INVOICE_NO}
            onChange={taxInvoiceNo => change({ taxInvoiceNo })}
          />
          <TextField
            isLtr
            id="bill-receipt"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.receiptNo}
            title={BILL_FIELDS.RECEIPT_NO}
            onChange={receiptNo => change({ receiptNo })}
          />
          <TextField
            id="bill-notes"
            validator={toErrorValidator()}
            type={FIELD_TYPES.TEXT}
            value={values.notes}
            title={BILL_FIELDS.NOTES}
            onChange={notes => change({ notes })}
          />
        </Box>
      }
    />
  );
};

export default ProjectBillDialog;
