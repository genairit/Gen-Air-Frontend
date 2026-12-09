import {
  EQUIPMENT_ROLE,
  QUOTATION_SYSTEM,
  QUOTATION_DECIMAL,
} from "../constants/quotation.constant";

import type {
  IQuotation,
  ICatalogueItem,
  IQuotationSection,
} from "../interfaces/quotation.interface";

import { catalogueLine } from "./quotation.utility";
import { CONDENSER_LOAD_TARGET } from "../constants/quotation-condenser.constant";

const hasRole = (section: IQuotationSection, role: string) =>
  section.items.some(line => line.equipmentRole === role && Number(line.quantity) > 0);

export const sectionIndoorBtu = (section: IQuotationSection): number =>
  section.items
    .filter(line => line.equipmentRole === EQUIPMENT_ROLE.INDOOR)
    .reduce(
      (total, line) =>
        total.plus(new QUOTATION_DECIMAL(line.quantity || 0).times(line.capacityBtu ?? 0)),
      new QUOTATION_DECIMAL(0),
    )
    .toNumber();

/** A VRF or multi system that has indoor units but no condenser yet. */
export const needsCondenser = (section: IQuotationSection): boolean =>
  (section.systemType === QUOTATION_SYSTEM.VRF || section.systemType === QUOTATION_SYSTEM.MULTI) &&
  hasRole(section, EQUIPMENT_ROLE.INDOOR) &&
  !hasRole(section, EQUIPMENT_ROLE.OUTDOOR);

/** The smallest priced condenser that carries the indoor total at the recommended 120% load. */
export const recommendCondenser = (
  outdoors: ICatalogueItem[],
  indoorBtu: number,
): ICatalogueItem | null => {
  const needed = indoorBtu / CONDENSER_LOAD_TARGET;
  const candidates = outdoors
    .filter(item => item.capacityBtu !== null && Number(item.price) > 0)
    .filter(item => (item.capacityBtu ?? 0) >= needed)
    .sort((a, b) => (a.capacityBtu ?? 0) - (b.capacityBtu ?? 0));

  return candidates[0] ?? null;
};

export const withCondenser = (
  quotation: IQuotation,
  sectionId: string,
  item: ICatalogueItem,
): IQuotation => ({
  ...quotation,
  sections: quotation.sections.map(section =>
    section.id === sectionId
      ? { ...section, items: [...section.items, catalogueLine(item, null)] }
      : section,
  ),
});
