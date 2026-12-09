import {
  MILESTONE_LIMITS,
  MILESTONE_PARSING,
  PROFIT_PCT_PATTERN,
  PRICE_IMPORT_STATUS,
  MONEY_AMOUNT_PATTERN,
  PRICE_IMPORT_PARSING,
} from "../constants/project-billing.constant";

import type {
  IApiMilestone,
  IMilestoneInput,
  IPriceImportRow,
  IAgreedPriceInput,
  IMilestoneFormRow,
} from "../interfaces/project-billing.interface";

import type { IApiProject } from "../interfaces/api.interface";

const normalizeApartmentKey = (key: string): string => key.replace(/\s+/g, "").toUpperCase();

const normalizePrice = (price: string): string =>
  PRICE_IMPORT_PARSING.THOUSANDS.test(price) ? price.replace(/,/g, "") : price;

const toKeyAndPrice = (line: string): { key: string; price: string } | null => {
  const cleaned = line.trim().replace(PRICE_IMPORT_PARSING.CURRENCY, "");
  const [first, ...rest] = cleaned.split(PRICE_IMPORT_PARSING.TAB);

  if (rest.length > 0) {
    return { key: first.trim(), price: normalizePrice(rest[rest.length - 1].trim()) };
  }

  const match = PRICE_IMPORT_PARSING.KEY_AND_PRICE.exec(cleaned);

  return match ? { key: match[1].trim(), price: normalizePrice(match[2]) } : null;
};

const classifyImportRow = (
  line: string,
  parsed: { key: string; price: string } | null,
  apartments: Map<string, IApiProject | null>,
  seenKeys: Set<string>,
): IPriceImportRow => {
  const empty = { line, key: "", newPrice: null, apartmentId: null, currentPrice: null };

  if (!parsed || !MONEY_AMOUNT_PATTERN.test(parsed.price)) {
    return { ...empty, status: PRICE_IMPORT_STATUS.INVALID };
  }

  const normalizedKey = normalizeApartmentKey(parsed.key);
  const apartment = apartments.get(normalizedKey) ?? null;
  const base = { line, key: parsed.key, newPrice: parsed.price };

  if (seenKeys.has(normalizedKey)) {
    return {
      ...base,
      apartmentId: null,
      currentPrice: null,
      status: PRICE_IMPORT_STATUS.DUPLICATE,
    };
  }
  seenKeys.add(normalizedKey);

  if (!apartments.has(normalizedKey)) {
    return { ...base, apartmentId: null, currentPrice: null, status: PRICE_IMPORT_STATUS.UNKNOWN };
  }

  if (!apartment) {
    return {
      ...base,
      apartmentId: null,
      currentPrice: null,
      status: PRICE_IMPORT_STATUS.AMBIGUOUS,
    };
  }

  const currentPrice = apartment.developerAgreedPrice ?? null;
  const isUnchanged = currentPrice !== null && Number(currentPrice) === Number(parsed.price);

  return {
    ...base,
    currentPrice,
    apartmentId: apartment.id,
    status: isUnchanged ? PRICE_IMPORT_STATUS.UNCHANGED : PRICE_IMPORT_STATUS.MATCHED,
  };
};

const toApartmentsByKey = (apartments: IApiProject[]): Map<string, IApiProject | null> =>
  apartments.reduce((byKey, apartment) => {
    if (!apartment.customerApartment) {
      return byKey;
    }

    const key = normalizeApartmentKey(apartment.customerApartment);
    byKey.set(key, byKey.has(key) ? null : apartment);

    return byKey;
  }, new Map<string, IApiProject | null>());

export const toPriceImportRows = (text: string, apartments: IApiProject[]): IPriceImportRow[] => {
  const byKey = toApartmentsByKey(apartments);
  const seenKeys = new Set<string>();

  return text
    .split(PRICE_IMPORT_PARSING.LINE_SEPARATOR)
    .filter(line => line.trim().length > 0)
    .map(line => classifyImportRow(line, toKeyAndPrice(line), byKey, seenKeys));
};

export const toAgreedPriceInputs = (rows: IPriceImportRow[]): IAgreedPriceInput[] =>
  rows.flatMap(row =>
    row.status === PRICE_IMPORT_STATUS.MATCHED && row.apartmentId && row.newPrice
      ? [{ apartmentId: row.apartmentId, price: row.newPrice }]
      : [],
  );

export const parseMilestonesFromTerms = (terms: string): IMilestoneInput[] =>
  terms
    .split(MILESTONE_PARSING.PART_SEPARATOR)
    .map(part => part.trim())
    .filter(part => part.length > 0)
    .flatMap(part => {
      const match = MILESTONE_PARSING.PERCENT_IN_TEXT.exec(part);

      if (!match) {
        return [];
      }

      const label = part.replace(match[0], "").replace(MILESTONE_PARSING.LABEL_EDGES, "");

      return [
        {
          percent: match[1],
          label: label || part,
          isReached: false,
          triggerEvent: "manual" as const,
        },
      ];
    });

export const toMilestoneRows = (milestones: IMilestoneInput[]): IMilestoneFormRow[] =>
  milestones.map((milestone, index) => ({ ...milestone, key: `milestone-${index}` }));

export const fromApiMilestones = (milestones: IApiMilestone[]): IMilestoneInput[] =>
  milestones.map(({ label, percent, isReached, triggerEvent }) => ({
    label,
    percent,
    isReached,
    triggerEvent,
  }));

export const isMilestoneValid = (milestone: IMilestoneInput): boolean =>
  milestone.label.trim().length > 0 &&
  milestone.label.trim().length <= MILESTONE_LIMITS.LABEL_MAX_LENGTH &&
  PROFIT_PCT_PATTERN.test(milestone.percent.trim());

export const areMilestonesValid = (milestones: IMilestoneInput[]): boolean =>
  milestones.length <= MILESTONE_LIMITS.MAX_COUNT && milestones.every(isMilestoneValid);

export const sumMilestonePercents = (milestones: IMilestoneInput[]): number =>
  Math.round(
    milestones.reduce((total, milestone) => total + (Number(milestone.percent) || 0), 0) * 100,
  ) / 100;

export const isMilestoneTotalComplete = (milestones: IMilestoneInput[]): boolean =>
  milestones.length === 0 ||
  Math.round(sumMilestonePercents(milestones) * 100) === MILESTONE_LIMITS.TOTAL_PERCENT * 100;

export const toMilestonePayload = (milestones: IMilestoneInput[]): IMilestoneInput[] =>
  milestones.map(({ label, percent, isReached, triggerEvent }) => ({
    isReached,
    triggerEvent,
    label: label.trim(),
    percent: percent.trim(),
  }));

export const keepReachedFlags = (
  parsed: IMilestoneInput[],
  previous: IMilestoneInput[],
): IMilestoneInput[] =>
  parsed.map(milestone => ({
    ...milestone,
    isReached: previous.some(item => item.label === milestone.label && item.isReached),
  }));
