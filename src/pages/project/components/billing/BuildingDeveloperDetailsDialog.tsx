import {
  toBuildingDetailsInput,
  isBuildingDetailsValid,
  toBuildingDetailsValues,
  getBuildingDetailsErrors,
  getFirstBuildingDetailsError,
} from "../../../../utilities/project-billing.utility";

import {
  PROJECT_BILLING_COPY,
  BUILDING_DETAILS_FIELDS,
} from "../../../../constants/project-billing.constant";

import type {
  IApiBuildingDeveloperDetails,
  IBuildingDeveloperDetailsFormValues,
} from "../../../../interfaces/project-billing.interface";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import TextField from "../../../../components/TextField/TextField";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import { toErrorValidator } from "../../../../utilities/field-feedback.utility";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { useUpdateBuildingDetailsMutation } from "../../../../hooks/mutations/project-billing.mutation";

interface IBuildingDeveloperDetailsDialogProps {
  projectId: string;
  onClose: () => void;
  details: IApiBuildingDeveloperDetails;
}

const BuildingDeveloperDetailsDialog: FC<IBuildingDeveloperDetailsDialogProps> = ({
  details,
  onClose,
  projectId,
}) => {
  const styles = usePageStyles();
  const updateMutation = useUpdateBuildingDetailsMutation(projectId);
  const [values, setValues] = useState<IBuildingDeveloperDetailsFormValues>(
    toBuildingDetailsValues(details),
  );
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);

  const errors = getBuildingDetailsErrors(values);
  const visibleError = (error: string) => (isSubmitAttempted ? error : "");
  const change = (changes: Partial<IBuildingDeveloperDetailsFormValues>) =>
    setValues(current => ({ ...current, ...changes }));

  const save = async () => {
    if (!isBuildingDetailsValid(values)) {
      setIsSubmitAttempted(true);
      throw new Error(getFirstBuildingDetailsError(values));
    }
    await updateMutation.mutateAsync(toBuildingDetailsInput(values));
  };

  return (
    <GenericPopup
      open
      onClose={onClose}
      title={PROJECT_BILLING_COPY.DETAILS_TITLE}
      buttons={{
        primary: { text: PROJECT_BILLING_COPY.SAVE, onClick: save },
        secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.grid({ minColumnWidth: 240, gap: "14px" })}>
          <TextField
            isLtr
            id="building-profit-pct"
            type={FIELD_TYPES.TEXT}
            value={values.profitPct}
            title={BUILDING_DETAILS_FIELDS.PROFIT_PCT}
            validator={toErrorValidator(visibleError(errors.profitPct))}
            onChange={profitPct => change({ profitPct })}
          />
          <TextField
            id="building-payment-terms"
            type={FIELD_TYPES.TEXT}
            value={values.paymentTerms}
            title={BUILDING_DETAILS_FIELDS.PAYMENT_TERMS}
            validator={toErrorValidator(visibleError(errors.paymentTerms))}
            onChange={paymentTerms => change({ paymentTerms })}
          />
          <TextField
            id="building-retention-terms"
            type={FIELD_TYPES.TEXT}
            value={values.retentionTerms}
            title={BUILDING_DETAILS_FIELDS.RETENTION_TERMS}
            validator={toErrorValidator(visibleError(errors.retentionTerms))}
            onChange={retentionTerms => change({ retentionTerms })}
          />
          <TextField
            id="building-insurance-terms"
            type={FIELD_TYPES.TEXT}
            value={values.insuranceTerms}
            title={BUILDING_DETAILS_FIELDS.INSURANCE_TERMS}
            validator={toErrorValidator(visibleError(errors.insuranceTerms))}
            onChange={insuranceTerms => change({ insuranceTerms })}
          />
          <TextField
            isLtr
            id="building-tama-apartments"
            type={FIELD_TYPES.TEXT}
            value={values.tamaApartments}
            title={BUILDING_DETAILS_FIELDS.TAMA_APARTMENTS}
            validator={toErrorValidator("")}
            onChange={tamaApartments => change({ tamaApartments })}
          />
          <TextField
            isLtr
            id="building-tenant-sheet"
            type={FIELD_TYPES.TEXT}
            value={values.tenantSheetUrl}
            title={BUILDING_DETAILS_FIELDS.TENANT_SHEET}
            validator={toErrorValidator(visibleError(errors.tenantSheetUrl))}
            onChange={tenantSheetUrl => change({ tenantSheetUrl })}
          />
        </Box>
      }
    />
  );
};

export default BuildingDeveloperDetailsDialog;
