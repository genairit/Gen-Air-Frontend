import {
  isApartmentCredit,
  isApartmentOwnership,
} from "../../../utilities/apartment-commercial.utility";

import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../page.style";
import Card from "../../../components/Card/Card";
import TextField from "../../../components/TextField/TextField";
import CardHeader from "../../../components/CardHeader/CardHeader";
import Autocomplete from "../../../components/Autocomplete/Autocomplete";
import { toErrorValidator } from "../../../utilities/field-feedback.utility";
import type { IApartmentEditValues } from "../../../interfaces/apartment.interface";
import { FIELD_TYPES } from "../../../components/TextField/constants/textfield.constants";
import { APARTMENT_OWNERSHIP_LABELS } from "../../../constants/apartment-commercial.constant";

interface IApartmentCommercialFieldsProps {
  isSubmitAttempted: boolean;
  values: IApartmentEditValues;
  onChange: (changes: Partial<IApartmentEditValues>) => void;
}

const ApartmentCommercialFields: FC<IApartmentCommercialFieldsProps> = ({
  values,
  onChange,
  isSubmitAttempted,
}) => {
  const styles = usePageStyles();
  const credit = values.apartmentCredit.trim();
  const creditError =
    isSubmitAttempted && credit && !isApartmentCredit(credit)
      ? "יש להזין סכום עם עד שתי ספרות אחרי הנקודה"
      : "";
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
          title="בעל קרקע בתמ״א / רוכש"
          value={values.apartmentOwnership}
          onChange={ownership =>
            onChange({ apartmentOwnership: isApartmentOwnership(ownership) ? ownership : null })
          }
        />
        <TextField
          isLtr
          title="מחיר זיכוי"
          id="apartment-credit"
          type={FIELD_TYPES.TEXT}
          value={values.apartmentCredit}
          validator={toErrorValidator(creditError)}
          onChange={apartmentCredit => onChange({ apartmentCredit })}
        />
      </Box>
    </Card>
  );
};

export default ApartmentCommercialFields;
