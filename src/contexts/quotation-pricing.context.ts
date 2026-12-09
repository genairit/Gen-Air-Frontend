import { createContext, useContext } from "react";

/** The quote's developer percent, so every line shows the price the customer will see without prop drilling. */
const QuotationPricingContext = createContext("0");

export const QuotationPricingProvider = QuotationPricingContext.Provider;
export const useDeveloperPercent = (): string => useContext(QuotationPricingContext);
