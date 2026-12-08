import type {
  IQuotation,
  ICatalogueItem,
  IQuotationSection,
} from "../interfaces/quotation.interface";

import { catalogueLine } from "./quotation.utility";
import { QUOTATION_SYSTEM } from "../constants/quotation.constant";
import { CREDIT_SKU } from "../constants/quotation-credit.constant";

export const isCreditLine = (line: { sku: string }): boolean => line.sku === CREDIT_SKU;

export const hasDeveloperCredit = (quotation: IQuotation): boolean =>
  quotation.sections.some(section => section.items.some(isCreditLine));

/** Puts a single negative developer-credit line first in the General section, replacing any earlier one. */
export const withDeveloperCredit = (
  quotation: IQuotation,
  item: ICatalogueItem,
  amount: string,
): IQuotation => {
  const line = {
    ...catalogueLine(item, null),
    quotedPrice: `-${amount.replace(/^-/, "")}`,
  };
  const cleaned = quotation.sections.map(section => ({
    ...section,
    items: section.items.filter(existing => !isCreditLine(existing)),
  }));
  const isGeneral = (section: IQuotationSection) =>
    section.brand === null && section.systemType === QUOTATION_SYSTEM.GENERAL;
  const target = cleaned.find(isGeneral);

  if (target) {
    return {
      ...quotation,
      sections: cleaned.map(section =>
        section === target ? { ...section, items: [line, ...section.items] } : section,
      ),
    };
  }

  const created: IQuotationSection = {
    id: crypto.randomUUID(),
    title: "כללי",
    brand: null,
    floorId: null,
    floorName: null,
    items: [line],
    systemType: QUOTATION_SYSTEM.GENERAL,
  };
  return { ...quotation, sections: [created, ...cleaned] };
};
