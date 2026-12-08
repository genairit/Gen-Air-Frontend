import type {
  IBoqType,
  TBoqSystem,
  IBoqPriceItem,
  IBoqEstimateData,
} from "../interfaces/boq-estimate.interface";

import { BOQ_VENT_CATEGORY, BOQ_EQUIPMENT_CATEGORY } from "../constants/boq-estimate.constant";

const SYSTEM_EQUIPMENT_PREFIX: Record<TBoqSystem, string> = {
  mc: "MC-",
  wa: "WA-",
  vrf: "",
  prep: "",
};

export const newBoqType = (system: TBoqSystem = "mc"): IBoqType => ({
  id: crypto.randomUUID(),
  name: "",
  count: 1,
  system,
  equip: "",
  units: [],
  conds: [],
  pipe: "",
  duct: "",
  grS: "",
  grR: "",
  ga: 0,
  mamad: false,
  vent: [],
  extra: [],
  removed: [],
});

export const emptyBoqData = (): IBoqEstimateData => ({ types: [newBoqType()] });

export const withType = (
  data: IBoqEstimateData,
  id: string,
  patch: Partial<IBoqType>,
): IBoqEstimateData => ({
  ...data,
  types: data.types.map(type => (type.id === id ? { ...type, ...patch } : type)),
});

export const withoutType = (data: IBoqEstimateData, id: string): IBoqEstimateData => ({
  ...data,
  types: data.types.filter(type => type.id !== id),
});

/** Price-list codes the engineer can pick as the main unit of a type. */
export const equipmentChoices = (prices: IBoqPriceItem[], system: TBoqSystem): IBoqPriceItem[] =>
  prices.filter(
    item =>
      item.category === BOQ_EQUIPMENT_CATEGORY &&
      (!SYSTEM_EQUIPMENT_PREFIX[system] || item.code.startsWith(SYSTEM_EQUIPMENT_PREFIX[system])),
  );

export const ventChoices = (prices: IBoqPriceItem[]): IBoqPriceItem[] =>
  prices.filter(item => item.category === BOQ_VENT_CATEGORY);

/** A project price override: empty text removes it, so the list price applies again. */
export const withProjectPrice = (
  data: IBoqEstimateData,
  code: string,
  value: string,
): IBoqEstimateData => {
  const next = { ...(data.projPrices ?? {}) };
  if (value.trim() === "") delete next[code];
  else next[code] = value;
  return { ...data, projPrices: next };
};

export const toggleOpenPrice = (
  data: IBoqEstimateData,
  code: string,
  open: boolean,
): IBoqEstimateData => {
  const current = data.openPrice ?? [];
  return {
    ...data,
    openPrice: open ? [...new Set([...current, code])] : current.filter(entry => entry !== code),
  };
};

export const toNumberOrZero = (value: string): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};
