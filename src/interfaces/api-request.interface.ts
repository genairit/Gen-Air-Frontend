import type { UserRoleType } from "../constants/user-role.constant";
import type { ClientKindType } from "../constants/client-kind.constant";
import type { IProjectContactInput } from "./project-contact.interface";
import type { ProjectPhaseType } from "../constants/project-phase.constant";
import type { PrioritySyncStatusType } from "../constants/priority-sync.constant";
import type { IApiProjectIntake, IApiProjectCustomerDetails } from "./api.interface";
import type { ApartmentOwnershipType } from "../constants/apartment-commercial.constant";

export interface IProjectQuery {
  search: string;
  archived?: boolean;
  managerId: string | null;
  projectTypeId: string | null;
  phase?: ProjectPhaseType | null;
}

export interface IProjectPageQuery extends IProjectQuery {
  stageId: string | null;
  nameSort?: "asc" | "desc";
}

export interface IProjectStageMovePayload {
  note?: string;
  stageId: string;
}

export interface IProjectMemberAssignment {
  userId: string;
  role: UserRoleType;
}

export type TProjectIntakePayload = Partial<Omit<IApiProjectIntake, "address" | "addressCity">>;

export interface IProjectPayload
  extends Partial<IApiProjectCustomerDetails>, TProjectIntakePayload {
  name: string;
  stageId?: string;
  stageNote?: string;
  customerId: string;
  notes: string | null;
  projectTypeId: string;
  existingDriveFolder?: string;
  members: IProjectMemberAssignment[];
  hasGeneralLightingCeilingLowering?: boolean;
  generalLightingCeilingLoweringHeight?: number | null;
  isTama?: boolean;
  tamaNotes?: string | null;
  contacts?: { contactId: string; role: string | null; isPrimary: boolean }[];
}

export interface IUserQuery {
  search: string;
  role: UserRoleType | null;
}

export interface ICustomerQuery {
  search: string;
  clientKind?: ClientKindType | null;
  prioritySyncStatus: PrioritySyncStatusType | null;
}

export interface IUserPayload {
  email: string;
  phone: string;
  lastName: string;
  password: string;
  firstName: string;
  assignedRoles: UserRoleType[];
}

export type TUserUpdatePayload = Partial<Omit<IUserPayload, "password">>;

export interface IUpdatePasswordPayload {
  password: string;
  currentPassword: string;
}

export interface ILoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface IAddressSearch {
  input: string;
  signal: AbortSignal;
  sessionToken: string;
}

export interface IAddressLookup {
  placeId: string;
  sessionToken: string;
}

export interface IApartmentQuery {
  search: string;
  stageId: string | null;
  nameSort?: "asc" | "desc";
}

export interface IApartmentPayload {
  customerId: string;
  customerFloor: number;
  hasOwnLighting?: boolean;
  customerApartment: string;
  existingDriveFolder?: string;
  engineerUserId?: string | null;
  contacts?: IProjectContactInput[];
  members?: IProjectMemberAssignment[];
  hasGeneralLightingCeilingLowering?: boolean;
  generalLightingCeilingLoweringHeight?: number | null;
}

export interface IApartmentChanges {
  name?: string;
  stageId?: string;
  stageNote?: string;
  customerId?: string;
  hasOwnTeam?: boolean;
  notes?: string | null;
  customerFloor?: number;
  hasOwnLighting?: boolean;
  customerApartment?: string;
  unitStatus?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  engineerUserId?: string | null;
  apartmentCredit?: string | null;
  customerBuilding?: string | null;
  contacts?: IProjectContactInput[];
  developerAgreedPrice?: string | null;
  members?: IProjectMemberAssignment[];
  hasGeneralLightingCeilingLowering?: boolean;
  apartmentOwnership?: ApartmentOwnershipType | null;
  generalLightingCeilingLoweringHeight?: number | null;
}
