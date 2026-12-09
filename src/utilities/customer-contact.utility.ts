import type {
  ICustomerContact,
  ICustomerContactDraft,
  ICustomerContactInput,
  ICustomerContactSummary,
} from "../interfaces/customer-contact.interface";

import { isEmail } from "class-validator";
import { toDialablePhone } from "./phone.utility";
import { isRecord, isNullableString } from "./guards/primitive.guard";
import { FIELD_INPUT_LIMITS } from "../constants/field-validation.constant";
import { CUSTOMER_CONTACT_COPY } from "../constants/customer-contact.constant";
import { CUSTOMER_OWN_CONTACT_COPY } from "../constants/customer-own-contact.constant";

export const isCustomerContact = (value: unknown): value is ICustomerContact => {
  if (!isRecord(value)) {
    return false;
  }

  const hasIdentity =
    typeof value.id === "string" &&
    isNullableString(value.customerId) &&
    typeof value.name === "string";
  const hasDetails =
    isNullableString(value.phone) && isNullableString(value.email) && isNullableString(value.role);
  return hasIdentity && hasDetails;
};

export const isCustomerContactList = (value: unknown): value is ICustomerContact[] =>
  Array.isArray(value) && value.every(isCustomerContact);

export const toCustomerContactDraft = (
  contact: ICustomerContact | null,
): ICustomerContactDraft => ({
  name: contact?.name ?? "",
  role: contact?.role ?? "",
  email: contact?.email ?? "",
  phone: contact?.phone ?? "",
});

export const toCustomerContactInput = (draft: ICustomerContactDraft): ICustomerContactInput => ({
  name: draft.name.trim(),
  role: draft.role.trim() || null,
  email: draft.email.trim() || null,
  phone: draft.phone.trim() || null,
});

export const getCustomerContactFieldErrors = (draft: ICustomerContactDraft) => {
  const input = toCustomerContactInput(draft);
  const invalidName =
    input.name.length < FIELD_INPUT_LIMITS.MIN_TEXT_LENGTH ||
    input.name.length > FIELD_INPUT_LIMITS.CUSTOMER_NAME_CHARACTERS;
  const invalidPhone = Boolean(input.phone && !toDialablePhone(input.phone));
  const invalidEmail = Boolean(input.email && !isEmail(input.email));
  const invalidRole = Boolean(
    input.role && input.role.length > FIELD_INPUT_LIMITS.CONTACT_ROLE_CHARACTERS,
  );

  return {
    name: invalidName ? CUSTOMER_CONTACT_COPY.NAME_ERROR : null,
    phone: invalidPhone ? CUSTOMER_CONTACT_COPY.PHONE_ERROR : null,
    email: invalidEmail ? CUSTOMER_CONTACT_COPY.EMAIL_ERROR : null,
    role: invalidRole ? CUSTOMER_CONTACT_COPY.ROLE_ERROR : null,
  };
};

export const validateCustomerContactDraft = (draft: ICustomerContactDraft): string[] =>
  Object.values(getCustomerContactFieldErrors(draft)).filter(error => error !== null);

export const formatCustomerContactDetails = (contact: ICustomerContact | null): string =>
  [contact?.phone, contact?.email].filter(Boolean).join(" · ") || CUSTOMER_OWN_CONTACT_COPY.EMPTY;

export const toCustomerContactSummary = (contact: ICustomerContact): ICustomerContactSummary => ({
  id: contact.id,
  phone: contact.phone,
  email: contact.email,
  isEmpty: !contact.phone && !contact.email,
});

/** Names of the details a contact still lacks (prototype missingContact). */
export const getMissingContactDetails = (contact: {
  phone?: string | null;
  email?: string | null;
}): string[] => [
  ...(contact.phone?.trim() ? [] : [CUSTOMER_CONTACT_COPY.MISSING_PHONE]),
  ...(contact.email?.trim() ? [] : [CUSTOMER_CONTACT_COPY.MISSING_EMAIL]),
];

/** What a client is still missing (prototype missingClient): tax id plus the primary contact's phone and email. */
export const getMissingClientDetails = (client: {
  taxId?: string | null;
  primaryContact?: { phone?: string | null; email?: string | null } | null;
  phone?: string | null;
  email?: string | null;
}): string[] => [
  ...(client.taxId?.trim() ? [] : [CUSTOMER_CONTACT_COPY.MISSING_TAX_ID]),
  ...getMissingContactDetails(client.primaryContact ?? client),
];
