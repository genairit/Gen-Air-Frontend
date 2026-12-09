import {
  isApartmentOwnership,
  isApartmentAmountInvalid,
} from "../../../utilities/apartment-commercial.utility";

import {
  APARTMENT_OWNERSHIP_LABELS,
  APARTMENT_COMMERCIAL_FIELDS,
} from "../../../constants/apartment-commercial.constant";

import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import TextField from "../../../components/TextField/TextField";
import { useListSettings } from "../../../hooks/app-setting.hook";
import CardHeader from "../../../components/CardHeader/CardHeader";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import { toErrorValidator } from "../../../utilities/field-feedback.utility";
import type { IApartmentEditValues } from "../../../interfaces/apartment.interface";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";

interface IApartmentCommercialFieldsProps {
  isSubmitAttempted: boolean;
  values: IApartmentEditValues;
  onChange: (changes: Partial<IApartmentEditValues>) => void;
}

const toAmountError = (value: string, isSubmitAttempted: boolean): string =>
  isSubmitAttempted && isApartmentAmountInvalid(value)
    ? APARTMENT_COMMERCIAL_FIELDS.INVALID_AMOUNT
    : "";

const ApartmentCommercialFields: FC<IApartmentCommercialFieldsProps> = ({
  values,
  onChange,
  isSubmitAttempted,
}) => {
  const styles = usePageStyles();
  const lists = useListSettings();
  const unitStatusItems = [
    ...new Set([...lists.unitStatuses, values.unitStatus].filter(Boolean)),
  ].map(status => ({ value: status, label: status }));
  const creditError = toAmountError(values.apartmentCredit, isSubmitAttempted);
  const agreedPriceError = toAmountError(values.developerAgreedPrice, isSubmitAttempted);
  const options = Object.entries(APARTMENT_OWNERSHIP_LABELS).map(([value, label]) => ({
    value,
    label,
  }));

  return (
    <Card>
      <CardHeader title="נתוני הדירה" />
      <Box sx={styles.grid({ minColumnWidth: 200, gap: "16px" })}>
        <Autocomplete
          isClearable
          items={options}
          isAutocomplete={false}
          value={values.apartmentOwnership}
          title={APARTMENT_COMMERCIAL_FIELDS.OWNERSHIP}
          onChange={ownership =>
            onChange({ apartmentOwnership: isApartmentOwnership(ownership) ? ownership : null })
          }
        />
        <Autocomplete
          isClearable
          isAutocomplete={false}
          items={unitStatusItems}
          value={values.unitStatus || null}
          title={APARTMENT_COMMERCIAL_FIELDS.UNIT_STATUS}
          onChange={status => onChange({ unitStatus: status ?? "" })}
        />
        <TextField
          isLtr
          id="apartment-credit"
          type={FIELD_TYPES.TEXT}
          value={values.apartmentCredit}
          validator={toErrorValidator(creditError)}
          title={APARTMENT_COMMERCIAL_FIELDS.CREDIT}
          onChange={apartmentCredit => onChange({ apartmentCredit })}
        />
        <TextField
          isLtr
          type={FIELD_TYPES.TEXT}
          id="apartment-agreed-price"
          value={values.developerAgreedPrice}
          validator={toErrorValidator(agreedPriceError)}
          title={APARTMENT_COMMERCIAL_FIELDS.AGREED_PRICE}
          onChange={developerAgreedPrice => onChange({ developerAgreedPrice })}
        />
        <TextField
          isLtr
          type={FIELD_TYPES.TEXT}
          validator={toErrorValidator()}
          value={values.customerBuilding}
          id="apartment-customer-building"
          title={APARTMENT_COMMERCIAL_FIELDS.BUILDING}
          onChange={customerBuilding => onChange({ customerBuilding })}
        />
      </Box>
    </Card>
  );
};

export default ApartmentCommercialFields;
