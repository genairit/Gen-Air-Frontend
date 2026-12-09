import { QUOTATION_DECIMAL } from "../constants/quotation.constant";

const parse = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new QUOTATION_DECIMAL(trimmed);
    return parsed.isFinite() ? parsed : null;
  } catch {
    return null;
  }
};

/**
 * A discount in shekels, turned into the exact final pre-VAT amount the quotation already prices from.
 * Empty or invalid input clears the target; a discount above the subtotal floors the price at zero.
 */
export const targetFromDiscountAmount = (subtotal: string, discount: string): string | null => {
  const amount = parse(discount);
  const base = parse(subtotal);
  if (!amount || !base || amount.isNegative()) return null;
  const target = base.minus(amount);

  return (target.isNegative() ? new QUOTATION_DECIMAL(0) : target).toFixed(2);
};

/** The shekel discount a final-price target implies, for showing it back in the amount field. */
export const discountAmountFromTarget = (subtotal: string, target: string | null): string => {
  const base = target === null ? null : parse(subtotal);
  const priced = target === null ? null : parse(target);
  if (!base || !priced) return "";
  const discount = base.minus(priced);

  return (discount.isNegative() ? new QUOTATION_DECIMAL(0) : discount).toFixed(2);
};
