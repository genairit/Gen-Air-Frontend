/** The prototype sizes a condenser so the indoor total is at most 120% of its capacity. */
export const CONDENSER_LOAD_TARGET = 1.2;

export const CONDENSER_COPY = {
  MISSING: "אין מעבה",
  ADD: "הוספה",
  NONE_FOUND: "לא נמצא מעבה מתאים בקטלוג",
  RECOMMENDED: "מומלץ",
} as const;

/** Largest page the catalogue search returns; the default of 20 can miss the right-sized unit. */
export const CONDENSER_CATALOGUE_LIMIT = 100;
