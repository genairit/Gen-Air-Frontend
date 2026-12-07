import {
  APARTMENT_OWNERSHIP,
  APARTMENT_OWNERSHIP_LABELS,
  APARTMENT_COMMERCIAL_FIELDS,
  type ApartmentOwnershipType,
} from "../constants/apartment-commercial.constant";

export const isApartmentOwnership = (value: unknown): value is ApartmentOwnershipType =>
  Object.values<unknown>(APARTMENT_OWNERSHIP).includes(value);

export const isApartmentCredit = (value: unknown): value is string =>
  typeof value === "string" && /^\d+(\.\d{1,2})?$/.test(value);

export const formatApartmentOwnership = (value: ApartmentOwnershipType | null): string =>
  value === null ? "לא הוגדר" : APARTMENT_OWNERSHIP_LABELS[value];

export const formatApartmentAmount = (value: string | null): string =>
  value === null ? "לא הוזן" : `${value} ₪`;

export const formatApartmentBuilding = (value: string | null): string =>
  value === null ? APARTMENT_COMMERCIAL_FIELDS.BUILDING_NOT_SET : value;

export const isApartmentAmountInvalid = (value: string): boolean => {
  const amount = value.trim();

  return amount.length > 0 && !isApartmentCredit(amount);
};
