import type { ChipVariantType } from "../constants/chip.constant";
import type { IApiUser, IApiProjectMember } from "./api.interface";
import type { IProjectLightingFormValues } from "./project.interface";
import type { IValidationResult } from "./validation-result.interface";
import type { ProjectMemberRoleType } from "../constants/user-role.constant";
import type { TFieldType } from "../components/TextField/constants/textfield.constants";
import type { ApartmentOwnershipType } from "../constants/apartment-commercial.constant";

export interface IApartmentUnitValues {
  floor: string;
  apartmentNumber: string;
}

export interface IApartmentFormValues extends IApartmentUnitValues, IProjectLightingFormValues {
  hasOwnLighting: boolean;
  customerId: string | null;
  engineerUserId: string | null;
  members: IApiProjectMember[] | null;
}

export interface IApartmentEditValues extends IApartmentFormValues {
  name: string;
  notes: string;
  stageNote: string;
  customerName: string;
  customerPhone: string;
  stageId: string | null;
  apartmentCredit: string;
  customerBuilding: string;
  unitStatus: string;
  developerAgreedPrice: string;
  apartmentOwnership: ApartmentOwnershipType | null;
}

export interface IApartmentTeamCandidate {
  user: IApiUser;
  role: ProjectMemberRoleType;
}

export type ApartmentFormFieldType = "floor" | "apartmentNumber";

export interface IApartmentFormFieldConfig {
  label: string;
  type: TFieldType;
  isRequired: boolean;
  placeholder: string;
  field: ApartmentFormFieldType;
  validate: (value: string) => IValidationResult;
}

export type TInheritanceSourceType = "building" | "overridden" | "own";

export interface IInheritanceBadgeConfig {
  label: string;
  description: string;
  variant: ChipVariantType;
}

export interface IApartmentPosition {
  total: number;
  position: number;
  nextId: string | null;
  previousId: string | null;
}

export interface IApartmentSelection {
  toggleAll: () => void;
  isAllSelected: boolean;
  toggle: (apartmentId: string) => void;
  isSelected: (apartmentId: string) => boolean;
}
