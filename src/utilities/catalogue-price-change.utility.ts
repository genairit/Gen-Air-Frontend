import {
  PRICE_CHANGE_COPY,
  PRICE_CHANGE_MAX_PERCENT,
} from "../constants/catalogue-price-change.constant";

import type {
  TPriceRounding,
  IPriceChangeInput,
} from "../interfaces/catalogue-price-change.interface";

export interface IPriceChangeDraft {
  brand: string;
  system: string;
  search: string;
  percent: string;
  category: string;
  rounding: TPriceRounding;
}

export const EMPTY_PRICE_CHANGE: IPriceChangeDraft = {
  brand: "",
  system: "",
  search: "",
  percent: "",
  category: "",
  rounding: "shekel",
};

const hasFilter = (draft: IPriceChangeDraft) =>
  Boolean(draft.brand || draft.system || draft.category || draft.search.trim());

/** The request for a draft, or the reason it cannot be sent. */
export const toPriceChangeInput = (
  draft: IPriceChangeDraft,
): { input: IPriceChangeInput } | { error: string } => {
  if (!hasFilter(draft)) return { error: PRICE_CHANGE_COPY.NEED_FILTER };
  const percent = Number(draft.percent.replace(",", "."));
  if (!Number.isFinite(percent) || !percent || Math.abs(percent) > PRICE_CHANGE_MAX_PERCENT) {
    return { error: PRICE_CHANGE_COPY.BAD_PERCENT };
  }

  return {
    input: {
      percent,
      rounding: draft.rounding,
      brand: draft.brand || undefined,
      system: draft.system || undefined,
      category: draft.category || undefined,
      search: draft.search.trim() || undefined,
    },
  };
};
