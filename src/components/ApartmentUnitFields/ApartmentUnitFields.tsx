import type {
  IApartmentUnitValues,
  ApartmentFormFieldType,
  IApartmentFormFieldConfig,
} from "../../interfaces/apartment.interface";

import { Box } from "@mui/material";
import TextField from "../TextField/TextField";
import { usePageStyles } from "../../pages/page.style";
import { type FC, type RefObject, useState } from "react";
import { getFieldFeedback } from "../../utilities/field-feedback.utility";
import { APARTMENT_UNIT_FIELDS } from "../../constants/apartment.constant";

interface IApartmentUnitFieldsProps {
  disabled?: boolean;
  isSubmitAttempted: boolean;
  values: IApartmentUnitValues;
  initialFocusRef?: RefObject<HTMLInputElement | null>;
  onChange: (changes: Partial<IApartmentUnitValues>) => void;
}

const ApartmentUnitFields: FC<IApartmentUnitFieldsProps> = ({
  values,
  onChange,
  disabled,
  initialFocusRef,
  isSubmitAttempted,
}) => {
  const styles = usePageStyles();
  const [touchedFields, setTouchedFields] = useState<ApartmentFormFieldType[]>([]);

  const markTouched = (field: ApartmentFormFieldType) =>
    setTouchedFields(current => [...current, field]);

  const renderField = (config: IApartmentFormFieldConfig) => {
    const feedback = getFieldFeedback({
      hint: null,
      isSubmitAttempted,
      isTouched: touchedFields.includes(config.field),
      validation: config.validate(values[config.field]),
    });

    return (
      <TextField
        key={config.field}
        type={config.type}
        disabled={disabled}
        title={config.label}
        value={values[config.field]}
        infoText={feedback.infoText}
        isRequired={config.isRequired}
        id={`apartment-${config.field}`}
        placeholder={config.placeholder}
        validator={() => feedback.validation}
        onBlur={() => markTouched(config.field)}
        onChange={value => onChange({ [config.field]: value })}
        inputRef={config.field === "floor" ? initialFocusRef : undefined}
      />
    );
  };

  return (
    <Box sx={styles.grid({ minColumnWidth: 240, gap: "16px" })}>
      {APARTMENT_UNIT_FIELDS.map(renderField)}
    </Box>
  );
};

export default ApartmentUnitFields;
