import {
  ADD_APARTMENT_COPY,
  BUILDING_PAGE_COPY,
  APARTMENT_PAGE_COPY,
} from "../constants/apartment.constant";

import {
  USER_ROLES,
  USER_ROLE_LABELS,
  PROJECT_MEMBER_ROLES,
} from "../constants/user-role.constant";

import type {
  IApartmentPosition,
  IApartmentUnitValues,
  IApartmentFormValues,
  IApartmentTeamCandidate,
} from "../interfaces/apartment.interface";

import { getFullName } from "./mappers/user.mapper";
import { getAssignedRoles } from "./user-role.utility";
import { STAGE_REASON_COPY } from "../constants/project-stage.constant";
import { APARTMENT_UNIT_FIELDS } from "../constants/apartment.constant";
import { APARTMENT_LIGHTING_COPY } from "../constants/apartment.constant";
import type { IApiProjectMember, IApiUser } from "../interfaces/api.interface";
import type { IApiProject, IApiProjectStage } from "../interfaces/api.interface";
import type { IProjectLightingFormValues } from "../interfaces/project.interface";
import { PROJECT_CONSTRAINT_COPY } from "../constants/project-constraints.constant";
import { getLightingHeightError, toLightingPayload } from "./project-constraints.utility";
import { PROJECT_DETAIL_FIELD_SETS } from "../constants/project-detail-field-set.constant";
import type { IApartmentChanges, IApartmentPayload } from "../interfaces/api-request.interface";

export type ProjectKindType = "building" | "apartment" | "standalone";

const APARTMENT_FORM_FIELDS = APARTMENT_UNIT_FIELDS;

export const getProjectKind = (project: IApiProject): ProjectKindType => {
  if (project.parentProjectId) {
    return "apartment";
  }

  if (project.projectType?.canHaveApartments) {
    return "building";
  }

  return "standalone";
};

export const isAutomaticQuotationProject = (project: IApiProject): boolean => {
  const kind = getProjectKind(project);
  return (
    kind === "building" ||
    (kind === "standalone" &&
      project.projectType?.detailFieldSet === PROJECT_DETAIL_FIELD_SETS.COMPANY)
  );
};

export const formatApartmentCount = (count: number) => {
  if (count === 0) {
    return "ללא דירות";
  }

  return `${count} דירות`;
};

export const formatApartmentNumberLabel = (apartmentNumber: string | null) =>
  `דירה ${apartmentNumber ?? ""}`;

export const formatFloorLabel = (floor: number | null) => `קומה ${floor ?? ""}`;

export const formatApartmentNumber = (apartment: IApiProject) =>
  formatApartmentNumberLabel(apartment.customerApartment);

export const formatFloor = (apartment: IApiProject) => formatFloorLabel(apartment.customerFloor);

export const formatApartmentHeading = (apartment: IApiProject) =>
  `${formatApartmentNumber(apartment)} · ${formatFloor(apartment)}`;

export const formatApartmentRecordHeading = (apartment: IApiProject) => {
  const unit = formatApartmentHeading(apartment);
  return apartment.name === formatApartmentNumber(apartment) ? unit : `${apartment.name} · ${unit}`;
};

export const formatEndCustomer = (apartment: IApiProject) =>
  apartment.customer?.name ?? apartment.customerName ?? BUILDING_PAGE_COPY.NO_END_CUSTOMER;

export const formatVisibleApartments = ({ visible, total }: { visible: number; total: number }) =>
  `מציג ${visible} מתוך ${total} דירות`;

export const formatApartmentPosition = (position: IApartmentPosition, buildingName: string) =>
  `דירה ${position.position} מתוך ${position.total} בבניין ${buildingName}`;

export const toApartmentUnitValues = (apartment: IApiProject): IApartmentUnitValues => ({
  floor: apartment.customerFloor?.toString() ?? "",
  apartmentNumber: apartment.customerApartment ?? "",
});

export const toApartmentUnitChanges = (
  original: IApiProject,
  values: IApartmentUnitValues,
): IApartmentChanges => {
  const customerFloor = Number(values.floor);
  const customerApartment = values.apartmentNumber.trim();
  const numberChanged = customerApartment !== original.customerApartment;
  const hasDefaultName = original.name === formatApartmentNumber(original);

  return {
    ...(customerFloor !== original.customerFloor && { customerFloor }),
    ...(numberChanged && { customerApartment }),
    ...(numberChanged && hasDefaultName && { name: formatApartmentNumberLabel(customerApartment) }),
  };
};

export const toApartmentPayload = (values: IApartmentFormValues): IApartmentPayload => ({
  customerId: values.customerId ?? "",
  customerFloor: Number(values.floor),
  customerApartment: values.apartmentNumber.trim(),
  ...(values.engineerUserId ? { engineerUserId: values.engineerUserId } : {}),
  ...(values.members === null ? {} : { members: toApartmentAssignments(values.members) }),
  ...(values.hasOwnLighting ? { hasOwnLighting: true, ...toLightingPayload(values) } : {}),
});

export const toApartmentLightingValues = (project: IApiProject): IProjectLightingFormValues => ({
  hasGeneralLightingCeilingLowering: project.hasGeneralLightingCeilingLowering ?? false,
  generalLightingCeilingLoweringHeight:
    project.generalLightingCeilingLoweringHeight?.toString() ?? "",
});

export const formatApartmentLighting = (values: IProjectLightingFormValues): string =>
  values.hasGeneralLightingCeilingLowering
    ? `${values.generalLightingCeilingLoweringHeight} ${PROJECT_CONSTRAINT_COPY.HEIGHT_UNIT}`
    : APARTMENT_LIGHTING_COPY.DISABLED;

export const countInvalidApartmentFields = (values: IApartmentFormValues) => {
  const unitErrors = APARTMENT_FORM_FIELDS.filter(
    config => !config.validate(values[config.field]).isValid,
  ).length;
  const customerErrors = Number(!values.customerId);
  const lightingErrors = Number(values.hasOwnLighting && Boolean(getLightingHeightError(values)));
  return unitErrors + customerErrors + lightingErrors;
};

export const toApartmentAssignments = (members: IApiProjectMember[]) =>
  members
    .filter(member => member.role !== USER_ROLES.ENGINEER)
    .map(({ userId, role }) => ({ userId, role }));

export const getApartmentTeamCandidates = (
  users: IApiUser[],
  members: IApiProjectMember[],
): IApartmentTeamCandidate[] =>
  users.flatMap(user => {
    const isActive = !user.deletedAt;

    if (!isActive) {
      return [];
    }

    const assignedRoles = getAssignedRoles(user);
    const availableRoles = PROJECT_MEMBER_ROLES.filter(role => {
      if (role === USER_ROLES.ENGINEER) return false;
      const hasAssignedRole = assignedRoles.includes(role);
      const roleHasMember = members.some(member => member.role === role);

      return hasAssignedRole && !roleHasMember;
    });

    return availableRoles.map(role => ({ user, role }));
  });

export const toApartmentTeamOptions = (
  candidates: IApartmentTeamCandidate[],
): (IApartmentTeamCandidate & { label: string })[] =>
  candidates.map(({ user, role }) => ({
    user,
    role,
    label: `${getFullName(user)} · ${USER_ROLE_LABELS[role]} (${user.employeeNumber})`,
  }));

export const formatParentCustomerNote = (building: IApiProject) =>
  `לקוח תיק האב: ${building.customer?.name ?? building.customerName ?? "לא שויך לקוח"}. הוא אינו לקוח הקצה של הדירה ואינו עובר אליה.`;

export const formatApartmentValidationCount = (count: number) =>
  `יש ${count} שדות לתיקון לפני ההוספה`;

export const findApartmentPosition = (
  apartments: IApiProject[],
  apartmentId: string,
): IApartmentPosition => {
  const index = apartments.findIndex(apartment => apartment.id === apartmentId);
  const isListed = index >= 0;

  if (!isListed) {
    return { position: 0, total: apartments.length, nextId: null, previousId: null };
  }

  return {
    position: index + 1,
    total: apartments.length,
    nextId: apartments[index + 1]?.id ?? null,
    previousId: apartments[index - 1]?.id ?? null,
  };
};

const TAMA_NOTE_PATTERN = /תמ[״"]א/;

export const hasTamaNote = (notes?: string | null) => TAMA_NOTE_PATTERN.test(notes ?? "");

export const formatBuildingBadge = (apartmentCount: number) =>
  `בניין · ${formatApartmentCount(apartmentCount)}`;

export const formatApartmentResults = (count: number) => `${count} תוצאות`;

export const findStage = (stages: IApiProjectStage[], stageId: string) =>
  stages.find(stage => stage.id === stageId) ?? null;

export const formatSelectedApartments = (count: number) =>
  `${count} ${BUILDING_PAGE_COPY.SELECTED}`;

export const formatBulkWaitingReasonTitle = (count: number) =>
  `העברת ${count} דירות לשלב ״${STAGE_REASON_COPY.STAGE_NAME}״`;

export const formatBulkWaitingReasonContext = (count: number) =>
  `הסיבה תישמר עבור כל ${count} הדירות שנבחרו ותוצג בציר הזמן של כל דירה.`;

export const formatInheritedNotesSummary = (notes: string | null) => {
  if (hasTamaNote(notes)) {
    return ADD_APARTMENT_COPY.HAS_NOTES;
  }

  return notes ?? ADD_APARTMENT_COPY.NO_NOTES;
};

export const formatBuildingEyebrow = (buildingName: string) =>
  `${APARTMENT_PAGE_COPY.BUILDING_PREFIX} ${buildingName}`;

export const toStageTabs = (stages: IApiProjectStage[]) =>
  stages.map(stage => ({ id: stage.id, label: stage.name, dotColor: stage.color }));

export const formatApartmentUnit = (apartment: IApiProject) =>
  `${formatFloor(apartment)} · ${formatApartmentNumber(apartment)}`;
