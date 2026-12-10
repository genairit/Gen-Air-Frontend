export const CATALOGUE_CHANGE_COPY = {
  TITLE: "יומן שינויי פריטים",
  EMPTY: "עדיין לא נערכו פריטים",
  CREATED: "נוסף פריט",
  ERROR: "טעינת היומן נכשלה",
} as const;

export const CATALOGUE_FIELD_LABELS: Record<string, string> = {
  price: "מחיר",
  unit: "יחידה",
  status: "סטטוס",
  description: "תיאור",
  preference: "העדפה",
  capacityBtu: "BTU",
  notForSale: "לא למכירה",
  equipmentRole: "תפקיד",
  equipmentTypes: "סוגים",
  includesRemote: "כולל שלט",
  includesThermostat: "כולל טרמוסטט",
};
