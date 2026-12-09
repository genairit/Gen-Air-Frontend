import type {
  IQuotation,
  ICatalogueItem,
  IQuotationSection,
} from "../interfaces/quotation.interface";

import {
  ROOM_UNIT_TOLERANCE,
  ROOM_WIZARD_MAX_ROOMS,
} from "../constants/quotation-room-wizard.constant";

import { catalogueLine } from "./quotation.utility";

export interface IWizardRoom {
  btu: number;
  name: string;
}

export interface IRoomUnitLine {
  rooms: string[];
  quantity: number;
  item: ICatalogueItem;
}

export interface IRoomUnitPlan {
  unmatched: string[];
  lines: IRoomUnitLine[];
}

/** "סלון 18000" per line: the last number is the BTU, the rest is the room name. */
export const parseRoomLines = (text: string): IWizardRoom[] => {
  const rooms: IWizardRoom[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const match = raw.trim().match(/^(.*?)[\s,:-]*(\d[\d,]*)$/);
    const btu = match ? Number(match[2].replace(/,/g, "")) : 0;
    if (!match || !(btu > 0)) continue;
    rooms.push({ name: match[1].trim() || `חדר ${rooms.length + 1}`, btu });
    if (rooms.length >= ROOM_WIZARD_MAX_ROOMS) break;
  }
  return rooms;
};

/** The smallest priced unit that covers the need; when none is big enough, the largest there is. */
export const pickIndoorUnit = (units: ICatalogueItem[], btu: number): ICatalogueItem | null => {
  const sized = units
    .filter(unit => unit.capacityBtu !== null && Number(unit.price) > 0)
    .sort((a, b) => (a.capacityBtu ?? 0) - (b.capacityBtu ?? 0));
  return (
    sized.find(unit => (unit.capacityBtu ?? 0) >= btu * ROOM_UNIT_TOLERANCE) ?? sized.at(-1) ?? null
  );
};

/** One line per unit model, with the rooms it serves. */
export const planRoomUnits = (rooms: IWizardRoom[], units: ICatalogueItem[]): IRoomUnitPlan => {
  const byId = new Map<string, IRoomUnitLine>();
  const unmatched: string[] = [];
  for (const room of rooms) {
    const item = pickIndoorUnit(units, room.btu);
    if (!item) {
      unmatched.push(room.name);
      continue;
    }
    const line = byId.get(item.id) ?? { item, quantity: 0, rooms: [] };
    line.quantity += 1;
    line.rooms.push(room.name);
    byId.set(item.id, line);
  }
  return { lines: [...byId.values()], unmatched };
};

export const withRoomUnits = (
  quotation: IQuotation,
  sectionId: string,
  plan: IRoomUnitPlan,
): IQuotation => ({
  ...quotation,
  sections: quotation.sections.map((section: IQuotationSection) =>
    section.id === sectionId
      ? {
          ...section,
          items: [
            ...section.items,
            ...plan.lines.map(entry => ({
              ...catalogueLine(entry.item, entry.item.capacityBtu),
              quantity: String(entry.quantity),
              location: entry.rooms.join(", "),
            })),
          ],
        }
      : section,
  ),
});
