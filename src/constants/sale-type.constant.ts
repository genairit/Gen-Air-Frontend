export const SALE_TYPES = {
  PRIVATE: "private",
  LARGE: "large",
  CONTRACTOR: "contractor",
  MONTHLY: "monthly",
  INSTITUTION: "institution",
  DESIGN: "design",
  SERVICE: "service",
  HEATING: "heating",
  COMMERCIAL: "commercial",
  BUILDING: "building",
  BUILDING_LARGE: "buildingLarge",
} as const;

export type SaleTypeType = (typeof SALE_TYPES)[keyof typeof SALE_TYPES];

export const SALE_TYPE_VALUES = Object.values(SALE_TYPES);

/** Name and short payment summary, verbatim from the prototype's SALE_TYPES / SALE_SHORT. */
export const SALE_TYPE_DETAILS: Record<SaleTypeType, { name: string; short: string }> = {
  private: { name: "לקוח פרטי", short: "מראש – העברה / עד 4 שיקים / עד 10 תשלומים" },
  large: {
    name: "לקוח גדול (מעל 100,000 ₪)",
    short: "30% חתימה · 60% אספקת מאיידים · 10% מסירה",
  },
  contractor: { name: "קבלן", short: "30-60-10 · שוטף+60" },
  monthly: { name: "הגשת חשבון חודשי", short: "חשבון חודשי · שוטף+30" },
  institution: { name: "מוסד / עמותה", short: "מראש – העברה / עד 10 שיקים / עד 10 תשלומים" },
  design: { name: "שירותי תכנון", short: "30% מקדמה · 40% תוכניות · 30% מכרז · שוטף+30" },
  service: { name: "קריאת שירות בתשלום", short: "לפי קריאה" },
  heating: { name: "חימום תת־רצפתי", short: "לפי הזמנה" },
  commercial: { name: "מסחרי / ציבורי (שוטף + 30)", short: "" },
  building: { name: "בנייה רוויה", short: "מראש · ביטול 40%" },
  buildingLarge: { name: "בנייה רוויה גדול (מעל 100,000 ₪)", short: "30-60-10 · ביטול 40%" },
};

export const SALE_TYPE_DEFAULT_COPY = { TITLE: "תנאי מכירה ברירת מחדל להצעות" } as const;

export const SALE_TYPE_COPY = {
  TITLE: "סוג מכירה",
  NONE: "לא נבחר",
} as const;

export const isSaleType = (value: unknown): value is SaleTypeType =>
  typeof value === "string" && (SALE_TYPE_VALUES as string[]).includes(value);

export const saleTypeLabel = (id: SaleTypeType): string => {
  const { name, short } = SALE_TYPE_DETAILS[id];

  return short ? `${name}: ${short}` : name;
};

export const SALE_TYPE_OPTIONS = SALE_TYPE_VALUES.map(id => ({ id, label: saleTypeLabel(id) }));
