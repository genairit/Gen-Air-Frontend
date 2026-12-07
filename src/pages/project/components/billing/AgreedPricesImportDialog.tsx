import {
  PRICE_IMPORT_LABELS,
  PROJECT_BILLING_COPY,
} from "../../../../constants/project-billing.constant";

import {
  toPriceImportRows,
  toAgreedPriceInputs,
} from "../../../../utilities/project-collection.utility";

import { Box } from "@mui/material";
import { useState, type FC } from "react";
import { usePageStyles } from "../../../page.style";
import Chip from "../../../../components/Chip/Chip";
import TextField from "../../../../components/TextField/TextField";
import { API_PAGE_SIZE } from "../../../../constants/api.constant";
import InlineError from "../../../../components/InlineError/InlineError";
import GenericPopup from "../../../../components/GenericPopup/GenericPopup";
import LoadingState from "../../../../components/LoadingState/LoadingState";
import { getApiErrorMessage } from "../../../../utilities/api-error.utility";
import { toErrorValidator } from "../../../../utilities/field-feedback.utility";
import { useAllApartmentsQuery } from "../../../../hooks/queries/apartment.query";
import { FIELD_TYPES } from "../../../../components/TextField/constants/textfield.constants";
import { useSetAgreedPricesMutation } from "../../../../hooks/mutations/project-billing.mutation";

interface IAgreedPricesImportDialogProps {
  projectId: string;
  onClose: () => void;
}

const AgreedPricesImportDialog: FC<IAgreedPricesImportDialogProps> = ({ projectId, onClose }) => {
  const styles = usePageStyles();
  const [text, setText] = useState("");
  const apartmentsQuery = useAllApartmentsQuery(projectId);
  const setPricesMutation = useSetAgreedPricesMutation(projectId);

  const apartments = apartmentsQuery.data ?? [];
  const isListPartial = apartments.length >= API_PAGE_SIZE;
  const rows = toPriceImportRows(text, apartments);
  const updates = toAgreedPriceInputs(rows);
  const canApply = updates.length > 0;

  const apply = async () => {
    if (!canApply) {
      throw new Error(PROJECT_BILLING_COPY.IMPORT_NOTHING);
    }
    await setPricesMutation.mutateAsync(updates);
  };

  return (
    <GenericPopup
      open
      maxWidth="md"
      onClose={onClose}
      title={PROJECT_BILLING_COPY.IMPORT_TITLE}
      guidelines={PROJECT_BILLING_COPY.IMPORT_HINT}
      buttons={{
        primary: {
          onClick: apply,
          isDisabled: !canApply,
          text: PROJECT_BILLING_COPY.IMPORT_APPLY,
        },
        secondary: { text: PROJECT_BILLING_COPY.CANCEL, onClick: onClose },
      }}
      content={
        <Box sx={styles.stack({ gap: "14px" })}>
          {apartmentsQuery.isPending && (
            <LoadingState label={PROJECT_BILLING_COPY.IMPORT_LOADING} />
          )}
          {apartmentsQuery.isError && (
            <InlineError message={getApiErrorMessage(apartmentsQuery.error)} />
          )}
          {isListPartial && <InlineError message={PROJECT_BILLING_COPY.IMPORT_PARTIAL_LIST} />}
          <TextField
            isLtr
            multiline
            value={text}
            id="agreed-prices-import"
            type={FIELD_TYPES.TEXT}
            onChange={setText}
            validator={toErrorValidator()}
            title={PROJECT_BILLING_COPY.IMPORT_PRICES}
          />
          {rows.length > 0 && (
            <Box sx={styles.stack({ gap: "6px" })}>
              <Box component="b">{`${PROJECT_BILLING_COPY.IMPORT_COUNTS}: ${updates.length}`}</Box>
              {rows.map((row, index) => (
                <Box key={`${index}-${row.line}`} sx={styles.row({ gap: "10px" })}>
                  <Box component="bdi">{row.key || row.line}</Box>
                  <Box component="bdi">{row.newPrice ?? ""}</Box>
                  <Chip label={PRICE_IMPORT_LABELS[row.status]} />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      }
    />
  );
};

export default AgreedPricesImportDialog;
