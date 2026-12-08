import {
  formatApartmentNumber,
  toApartmentUnitValues,
  toApartmentAssignments,
  toApartmentUnitChanges,
  toApartmentLightingValues,
} from "./apartment.utility";

import {
  isProjectContactRole,
  setProjectRoleContact,
  projectRoleContactsFromLinks,
} from "./project-contact-role.utility";

import type {
  IProjectContactLink,
  IProjectContactInput,
} from "../interfaces/project-contact.interface";

import { toOptionalText } from "./text.utility";
import { USER_ROLES } from "../constants/user-role.constant";
import type { IApiProject } from "../interfaces/api.interface";
import { toLightingPayload } from "./project-constraints.utility";
import type { IApartmentChanges } from "../interfaces/api-request.interface";
import type { IApartmentEditValues } from "../interfaces/apartment.interface";
import type { ICustomerContact } from "../interfaces/customer-contact.interface";
import type { ProjectContactRoleType } from "../constants/project-contact-role.constant";

export const toApartmentEditValues = (apartment: IApiProject): IApartmentEditValues => ({
  ...toApartmentUnitValues(apartment),
  ...toApartmentLightingValues(apartment),
  stageNote: "",
  name: apartment.name,
  stageId: apartment.stageId,
  customerId: apartment.customerId,
  notes: apartment.notes ?? "",
  customerName: apartment.customerName ?? "",
  hasOwnLighting: apartment.hasOwnLighting ?? false,
  customerPhone: apartment.customerPhone ?? "",
  apartmentCredit: apartment.apartmentCredit ?? "",
  customerBuilding: apartment.customerBuilding ?? "",
  unitStatus: apartment.unitStatus ?? "",
  developerAgreedPrice: apartment.developerAgreedPrice ?? "",
  apartmentOwnership: apartment.apartmentOwnership ?? null,
  engineerUserId:
    apartment.members?.find(member => member.role === USER_ROLES.ENGINEER)?.userId ?? null,
  members: apartment.hasOwnTeam
    ? (apartment.members ?? []).filter(member => member.role !== USER_ROLES.ENGINEER)
    : null,
});

const changedAssignments = (before: IApartmentEditValues, after: IApartmentEditValues) => {
  if (after.members === null) {
    return before.members === null ? {} : { hasOwnTeam: false };
  }

  const members = toApartmentAssignments(after.members);
  const originalMembers = toApartmentAssignments(before.members ?? []);
  const isUnchanged =
    before.members !== null &&
    members.length === originalMembers.length &&
    members.every(member =>
      originalMembers.some(
        original => original.userId === member.userId && original.role === member.role,
      ),
    );

  return isUnchanged ? {} : { hasOwnTeam: true, members };
};

export const toApartmentEditChanges = (
  apartment: IApiProject,
  values: IApartmentEditValues,
): IApartmentChanges => {
  const original = toApartmentEditValues(apartment);
  const name = values.name.trim();
  const notes = toOptionalText(values.notes);
  const stageNote = toOptionalText(values.stageNote);
  const customerName = toOptionalText(values.customerName);
  const customerPhone = toOptionalText(values.customerPhone);
  const apartmentCredit = toOptionalText(values.apartmentCredit);
  const customerBuilding = toOptionalText(values.customerBuilding);
  const unitStatus = toOptionalText(values.unitStatus);
  const developerAgreedPrice = toOptionalText(values.developerAgreedPrice);
  const lighting = toLightingPayload(values);
  const originalLighting = toLightingPayload(original);
  const lightingChanged =
    values.hasOwnLighting !== original.hasOwnLighting ||
    (values.hasOwnLighting &&
      (lighting.hasGeneralLightingCeilingLowering !==
        originalLighting.hasGeneralLightingCeilingLowering ||
        lighting.generalLightingCeilingLoweringHeight !==
          originalLighting.generalLightingCeilingLoweringHeight));
  const changedStageId = values.stageId === original.stageId ? null : values.stageId;

  return {
    ...toApartmentUnitChanges(apartment, values),
    ...changedAssignments(original, values),
    ...(name !== apartment.name && { name }),
    ...(notes !== toOptionalText(original.notes) && { notes }),
    ...(changedStageId && { stageId: changedStageId, ...(stageNote && { stageNote }) }),
    ...(values.customerId &&
      values.customerId !== original.customerId && { customerId: values.customerId }),
    ...(!values.customerId &&
      customerName !== toOptionalText(original.customerName) && { customerName }),
    ...(!values.customerId &&
      customerPhone !== toOptionalText(original.customerPhone) && { customerPhone }),
    ...(apartmentCredit !== toOptionalText(original.apartmentCredit) && { apartmentCredit }),
    ...(customerBuilding !== toOptionalText(original.customerBuilding) && { customerBuilding }),
    ...(unitStatus !== toOptionalText(original.unitStatus) && { unitStatus }),
    ...(developerAgreedPrice !== toOptionalText(original.developerAgreedPrice) && {
      developerAgreedPrice,
    }),
    ...(values.apartmentOwnership !== original.apartmentOwnership && {
      apartmentOwnership: values.apartmentOwnership,
    }),
    ...(values.engineerUserId !== original.engineerUserId && {
      engineerUserId: values.engineerUserId,
    }),
    ...(lightingChanged && {
      hasOwnLighting: values.hasOwnLighting,
      ...(values.hasOwnLighting && lighting),
    }),
  };
};

export const getEffectiveApartmentEditName = (
  apartment: IApiProject,
  values: IApartmentEditValues,
) =>
  values.name.trim() === formatApartmentNumber(apartment) && values.name === apartment.name
    ? (toApartmentUnitChanges(apartment, values).name ?? values.name)
    : values.name;

export const toApartmentContactInputs = (
  links: IProjectContactLink[],
  roleEdits: Record<string, string>,
): IProjectContactInput[] =>
  links.map(({ contactId, role, isPrimary }) => ({
    contactId,
    isPrimary,
    role:
      !isProjectContactRole(role) && contactId in roleEdits
        ? toOptionalText(roleEdits[contactId])
        : role,
  }));

export const haveApartmentContactsChanged = (
  original: IProjectContactLink[],
  contacts: IProjectContactInput[],
) =>
  original.length !== contacts.length ||
  contacts.some(
    contact =>
      !original.some(
        link =>
          link.contactId === contact.contactId &&
          link.role === contact.role &&
          link.isPrimary === contact.isPrimary,
      ),
  );

export const setApartmentRoleContact = (
  links: IProjectContactLink[],
  projectId: string,
  role: ProjectContactRoleType,
  contact: ICustomerContact | null,
): IProjectContactLink[] => {
  setProjectRoleContact(projectRoleContactsFromLinks(links), role, contact);
  const remaining = links.map(link => {
    if (contact && link.contactId === contact.id) {
      return { ...link, contact, role };
    }
    return link.role === role ? { ...link, role: null } : link;
  });

  if (!contact || remaining.some(link => link.contactId === contact.id)) {
    return remaining;
  }

  return [...remaining, { projectId, contact, role, contactId: contact.id, isPrimary: false }];
};

export const setApartmentAdditionalContacts = (
  links: IProjectContactLink[],
  projectId: string,
  selected: ICustomerContact[],
): IProjectContactLink[] => [
  ...links.filter(link => isProjectContactRole(link.role)),
  ...selected.map(
    contact =>
      links.find(link => link.contactId === contact.id) ?? {
        projectId,
        contact,
        role: null,
        contactId: contact.id,
        isPrimary:
          !links.some(link => link.isPrimary) &&
          links.length === 0 &&
          selected[0]?.id === contact.id,
      },
  ),
];
