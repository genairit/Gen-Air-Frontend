import { CREDIT_SKU } from "../constants/quotation-credit.constant";
import { EQUIPMENT_ROLE, QUOTATION_DECIMAL } from "../constants/quotation.constant";

/** Fixed price of a pipe line when the quote has a developer percent (matches the backend / prototype PIPE_FIXED). */
const DEVELOPER_PIPE_PRICE = "150";
const PIPE_SKU = "IN-PI";

interface IPricedLine {
  sku?: string;
  quantity: string;
  quotedPrice: string;
  description?: string;
  equipmentRole?: string | null;
}

/** A pipe line (prototype isPipe): the pipe role, the IN-PI item, or a description that says צנרת. */
export const isPipeLine = (line: IPricedLine): boolean =>
  line.equipmentRole === EQUIPMENT_ROLE.PIPE ||
  line.sku === PIPE_SKU ||
  /צנרת/.test(line.description ?? "");

const decimal = (value: string): InstanceType<typeof QUOTATION_DECIMAL> => {
  const parsed = new QUOTATION_DECIMAL(value.trim() === "" ? 0 : value);
  return parsed.isFinite() ? parsed : new QUOTATION_DECIMAL(0);
};

/** A negative quantity takes an item off the standard: half its price, no developer share. */
export const isStandardCredit = (line: IPricedLine): boolean =>
  line.sku !== CREDIT_SKU && decimal(line.quantity).isNegative();

/** The unit price the customer sees: developer gross-up `price ÷ (1 − X%)`, pipe fixed, negative quantity at 50%. */
export const quotationLineUnitPrice = (line: IPricedLine, developerPercent = "0"): string => {
  const price = decimal(line.quotedPrice);
  if (line.sku === CREDIT_SKU || price.isNegative()) {
    return price.toFixed();
  }
  if (isStandardCredit(line)) {
    return price.div(2).toDecimalPlaces(2).toFixed();
  }
  const percent = decimal(developerPercent);
  if (percent.lte(0) || percent.gte(100)) {
    return price.toFixed();
  }
  if (isPipeLine(line)) {
    return DEVELOPER_PIPE_PRICE;
  }

  return price
    .div(new QUOTATION_DECIMAL(1).minus(percent.div(100)))
    .toDecimalPlaces(2)
    .toFixed();
};
