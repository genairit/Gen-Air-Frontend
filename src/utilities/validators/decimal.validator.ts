import { REGEX_VALIDATION } from "../../constants/regex.constants";
import { type IValidationResult } from "../../interfaces/validation-result.interface";

export const validateDecimal = (value: string): IValidationResult => {
  if (!value) {
    return { isValid: false, errorText: "" };
  }

  const isValid = REGEX_VALIDATION.DECIMAL.test(value);

  return {
    isValid,
    errorText: isValid ? "" : "מספר בלבד (אפשר עם נקודה עשרונית)",
  };
};
