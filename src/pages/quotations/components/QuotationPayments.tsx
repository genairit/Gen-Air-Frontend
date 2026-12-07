import {
  getOptionLabels,
  findOptionIdByLabel,
  findOptionLabelById,
} from "../../../utilities/option.utility";

import {
  isSaleType,
  SALE_TYPE_COPY,
  SALE_TYPE_OPTIONS,
} from "../../../constants/sale-type.constant";

import { Box } from "@mui/material";
import type { FC, ReactNode } from "react";
import styles from "../quotation.module.css";
import QuotationInput from "./QuotationInput";
import Card from "../../../components/Card/Card";
import Icon from "../../../components/Icon/Icon";
import { ICON_NAMES } from "../../../constants/icon.constant";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import type { IQuotation } from "../../../interfaces/quotation.interface";
import { quotationPaymentRows } from "../../../utilities/quotation-presentation.utility";
import { quotationPaymentConfiguration } from "../../../utilities/quotation-payment.utility";
import { PAYMENT_CONFIGURATION_COPY } from "../../../constants/payment-configuration.constant";
import PaymentConfigurationEditor from "../../../components/PaymentConfigurationEditor/PaymentConfigurationEditor";

interface IQuotationPaymentsProps {
  disabled: boolean;
  quotation: IQuotation;
  customerDefault?: ReactNode;
  onChange: (quotation: IQuotation) => void;
}
const QuotationPayments: FC<IQuotationPaymentsProps> = ({
  quotation,
  disabled,
  onChange,
  customerDefault,
}) => {
  const amounts = quotationPaymentRows(quotation).map(stage => stage.amount);
  const changeSaleType = (label: string | null) => {
    const saleType = findOptionIdByLabel(SALE_TYPE_OPTIONS, label);

    onChange({ ...quotation, saleType: isSaleType(saleType) ? saleType : null });
  };
  const isUnset = quotation.paymentSchedule.length === 0 && quotation.paymentTerms === null;
  return (
    <Card>
      <Box component="div" className={styles.cardTitle}>
        <Box component="span" aria-hidden="true" className={styles.cardIcon}>
          <Icon name={ICON_NAMES.PAYMENT} />
        </Box>
        <Box component="div">
          <Box component="h2">תנאי תשלום</Box>
          <Box component="p" className={styles.muted}>
            {PAYMENT_CONFIGURATION_COPY.QUOTE_HELP}
          </Box>
        </Box>
      </Box>
      {customerDefault}
      <Autocomplete
        disabled={disabled}
        isAutocomplete={false}
        onChange={changeSaleType}
        title={SALE_TYPE_COPY.TITLE}
        options={getOptionLabels(SALE_TYPE_OPTIONS)}
        value={findOptionLabelById(SALE_TYPE_OPTIONS, quotation.saleType ?? null)}
      />
      <PaymentConfigurationEditor
        amounts={amounts}
        disabled={disabled}
        value={quotationPaymentConfiguration(quotation)}
        onChange={configuration => onChange({ ...quotation, ...configuration })}
      />
      {isUnset && (
        <Box component="p" role="status" className={styles.muted}>
          בחרו תנאי תשלום או הוסיפו שלב תשלום.
        </Box>
      )}
      <QuotationInput
        maxLength={1000}
        disabled={disabled}
        placeholder="ריק כברירת מחדל"
        value={quotation.paymentTermsNote}
        caption="הערת תנאי תשלום (בהצעה זו בלבד)"
        label="הערה לתנאי התשלום (להצעה זו בלבד)"
        onChange={event => onChange({ ...quotation, paymentTermsNote: event.target.value })}
      />
    </Card>
  );
};
export default QuotationPayments;
