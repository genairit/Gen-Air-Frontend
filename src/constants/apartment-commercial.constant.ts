export const APARTMENT_OWNERSHIP = {
  LANDOWNER: "landowner",
  BUYER: "buyer",
  RENTER: "renter",
} as const;

export type ApartmentOwnershipType = (typeof APARTMENT_OWNERSHIP)[keyof typeof APARTMENT_OWNERSHIP];

export const APARTMENT_OWNERSHIP_LABELS = {
  [APARTMENT_OWNERSHIP.LANDOWNER]: "בעל קרקע",
  [APARTMENT_OWNERSHIP.BUYER]: "רוכש",
  [APARTMENT_OWNERSHIP.RENTER]: "השכרה",
} as const;

export const APARTMENT_COMMERCIAL_FIELDS = {
  CREDIT: "מחיר זיכוי",
  BUILDING: "בניין",
  UNIT_STATUS: "סטטוס דירה",
  AGREED_PRICE: "מחיר הזמנת יזם",
  BUILDING_NOT_SET: "לא הוגדר",
  OWNERSHIP: "סוג: רוכש / בעל קרקע / השכרה",
  INVALID_AMOUNT: "יש להזין סכום עם עד שתי ספרות אחרי הנקודה",
} as const;
