import type {
  IScannedItem,
  IScanLineChoice,
  IScannedCatalogueMatch,
} from "../interfaces/quotation-scan.interface";

import { QUOTATION_SYSTEM } from "../constants/quotation.constant";
import { QUOTATION_SCAN_DEFAULT_SECTION } from "../constants/quotation-scan.constant";
import type { IQuotationLine, IQuotationSection } from "../interfaces/quotation.interface";

export const initialScanChoice = (item: IScannedItem): IScanLineChoice => ({
  useSuggestion: false,
  quantity: String(item.quantity),
  price: item.price ? String(item.price) : "",
});

/** The price-list item a line will use, or null when the line cannot be created. */
export const scanLineTarget = (
  item: IScannedItem,
  choice: IScanLineChoice,
): IScannedCatalogueMatch | null =>
  item.isSection ? null : (item.match ?? (choice.useSuggestion ? item.suggestion : null));

const toLine = (
  target: IScannedCatalogueMatch,
  item: IScannedItem,
  choice: IScanLineChoice,
  useTodayPrice: boolean,
): IQuotationLine => {
  const typed = Number(choice.price);
  const price =
    useTodayPrice || !Number.isFinite(typed) || typed <= 0 ? target.price : choice.price;
  return {
    id: crypto.randomUUID(),
    catalogueItemId: target.id,
    parentItemId: null,
    equipmentType: null,
    controlKind: null,
    sku: target.sku,
    description: item.description || target.description,
    unit: target.unit,
    quotedPrice: String(price),
    quantity: String(Number(choice.quantity) > 0 ? Number(choice.quantity) : 1),
    location: "",
    circuit: null,
    requestedCapacityBtu: null,
    capacityBtu: null,
    equipmentRole: "unit",
    includesRemote: false,
    includesThermostat: false,
  };
};

/** Groups the usable lines under the old quotation's section headings. */
export const buildScanSections = (
  items: readonly IScannedItem[],
  choices: readonly IScanLineChoice[],
  useTodayPrice: boolean,
): IQuotationSection[] => {
  const sections: IQuotationSection[] = [];
  const open = (title: string) => {
    const section: IQuotationSection = {
      id: crypto.randomUUID(),
      title,
      brand: null,
      items: [],
      systemType: QUOTATION_SYSTEM.GENERAL,
    };
    sections.push(section);
    return section;
  };
  let current: IQuotationSection | null = null;
  items.forEach((item, index) => {
    if (item.isSection) {
      current = open(item.description || QUOTATION_SCAN_DEFAULT_SECTION);
      return;
    }
    const target = scanLineTarget(item, choices[index]);
    if (!target) return;
    current ??= open(QUOTATION_SCAN_DEFAULT_SECTION);
    current.items.push(toLine(target, item, choices[index], useTodayPrice));
  });
  return sections.filter(section => section.items.length > 0);
};

export const skippedScanLines = (
  items: readonly IScannedItem[],
  choices: readonly IScanLineChoice[],
): IScannedItem[] =>
  items.filter((item, index) => !item.isSection && !scanLineTarget(item, choices[index]));
