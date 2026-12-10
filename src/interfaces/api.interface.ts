import type { UserRoleType } from "../constants/user-role.constant";
import type { ICustomerContact } from "./customer-contact.interface";
import type { IPaymentStage } from "./payment-configuration.interface";
import type { PermissionType } from "../constants/permission.constant";
import type { ClientKindType } from "../constants/client-kind.constant";
import type { SaleTypeType } from "../constants/sale-type.constant";
import type { ProjectPhaseType } from "../constants/project-phase.constant";
import type { PaymentTermsType } from "../constants/payment-terms.constant";
import type { FolderContentStatusType } from "../constants/drive-folder.constant";
import type { PrioritySyncStatusType } from "../constants/priority-sync.constant";
import type { SharedDocumentStatusType } from "../constants/shared-document.constant";
import type { ApartmentOwnershipType } from "../constants/apartment-commercial.constant";
import type { ProjectDetailFieldSetType } from "../constants/project-detail-field-set.constant";

export interface ICursorPage<TItem> {
  items: TItem[];
  nextCursor: string | null;
}

export interface IApiUser {
  id: string;
  email: string;
  phone: string;
  lastName: string;
  firstName: string;
  role: UserRoleType;
  employeeNumber: string;
  deletedAt: string | null;
  assignedRoles?: UserRoleType[];
}

export interface IApiAuthorizedUser extends IApiUser {
  assignedRoles: UserRoleType[];
  permissions: PermissionType[];
}

export interface ILoginResponse {
  accessToken: string;
  user: IApiAuthorizedUser;
}

export interface IApiProjectStage {
  id: string;
  name: string;
  position: number;
  tag: string | null;
  color: string | null;
  description: string | null;
}

export interface IApiProjectType {
  id: string;
  name: string;
  position: number;
  tag: string | null;
  icon: string | null;
  subtitle: string | null;
  description: string | null;
  canHaveApartments: boolean;
  detailFieldSet: ProjectDetailFieldSetType;
}

export interface IApiProjectMember {
  id: string;
  userId: string;
  user?: IApiUser;
  role: UserRoleType;
}

export interface IApiProjectCustomerDetails {
  customerName: string | null;
  customerCity: string | null;
  customerUnit: string | null;
  customerFloor: number | null;
  customerPhone: string | null;
  customerEmail: string | null;
  customerAddress: string | null;
  customerApartment: string | null;
  customerCompanyNumber: string | null;
  customerAssociationNumber: string | null;
}

export type CustomerDetailFieldType = keyof IApiProjectCustomerDetails;

export interface IApiProjectIntake {
  address: string | null;
  contactName: string | null;
  contactRole: string | null;
  addressCity: string | null;
  contactPhone: string | null;
  addressPlaceId: string | null;
}

export type InheritedProjectFieldType = keyof Pick<
  IApiProjectIntake,
  "address" | "addressCity" | "addressPlaceId"
>;

export interface IApiCustomerReference {
  id: string;
  name: string;
}

export interface IApiProjectReference {
  id: string;
  code: string;
  name: string;
  customer?: IApiCustomerReference | null;
}

export interface IApiApartmentDocumentLink {
  url: string;
  label: string;
}

export interface IApiApartmentDocuments {
  plans: IApiApartmentDocumentLink[];
  orders: IApiApartmentDocumentLink[];
  quotations: IApiApartmentDocumentLink[];
}

export interface IApiApartmentFolderDocuments {
  apartmentId: string;
  documents: IApiApartmentDocuments;
}

export interface IApiApartmentCommercial {
  hasOrder: boolean;
  orderTotal: string | null;
  documents?: IApiApartmentDocuments;
  plan: { status: string; version: number } | null;
  quotation: { status: string; number: string } | null;
}

export interface IApiProject extends IApiProjectCustomerDetails, IApiProjectIntake {
  id: string;
  code: string;
  name: string;
  stageId: string;
  updatedAt: string;
  notes: string | null;
  hasOwnTeam?: boolean;
  projectTypeId: string;
  apartmentCount?: number;
  collectedPercent?: number | null;
  orderTotal?: number | null;
  paidTotal?: number | null;
  hasOwnLighting?: boolean;
  stage?: IApiProjectStage;
  customerId: string | null;
  priorityId: string | null;
  archivedAt?: string | null;
  unitStatus?: string | null;
  parentNotes?: string | null;
  driveFolderLinked?: boolean;
  driveFolderId: string | null;
  waitingReason?: string | null;
  projectType?: IApiProjectType;
  members?: IApiProjectMember[];
  customer?: IApiCustomer | null;
  parentProjectId: string | null;
  phase?: ProjectPhaseType | null;
  isTama?: boolean;
  tamaNotes?: string | null;
  apartmentCredit?: string | null;
  prioritySyncedAt: string | null;
  customerBuilding?: string | null;
  linkedCustomerName?: string | null;
  developerAgreedPrice?: string | null;
  commercial?: IApiApartmentCommercial;
  sharedDocumentFileId?: string | null;
  parentProject?: IApiProjectReference;
  hasGeneralLightingCeilingLowering?: boolean;
  inheritedFields?: InheritedProjectFieldType[];
  apartmentOwnership?: ApartmentOwnershipType | null;
  generalLightingCeilingLoweringHeight?: number | null;
}

export type TCountsByStageId = Record<string, number>;

export interface IProjectStageCounts {
  total: number;
  byStage: TCountsByStageId;
}

export interface IApiStageTransition {
  id: string;
  createdAt: string;
  toStageId: string;
  note?: string | null;
  changedBy?: IApiUser;
  toStage?: IApiProjectStage;
  changedByRole: UserRoleType;
}

export interface IApiDriveItem {
  id: string;
  name: string;
  mimeType: string;
  isFolder: boolean;
  size: number | null;
  webViewLink: string | null;
  modifiedTime: string | null;
}

export interface IApiDriveFolder {
  id: string;
  name: string;
  fileCount: number | null;
  contentStatus: FolderContentStatusType;
}

export interface IApiDriveContents {
  folderId: string;
  files: IApiDriveItem[];
  folders: IApiDriveFolder[];
  missingTemplateFolders?: string[];
}

export interface IApiSharedDocument {
  status: SharedDocumentStatusType;
  file: { id: string; name: string; url: string } | null;
}

export type TUserRoleCounts = Record<UserRoleType, number> & { total: number };

export interface IApiPlaceSuggestion {
  placeId: string;
  mainText: string;
  secondaryText: string | null;
}

export interface IApiPlaceAddress {
  placeId: string;
  city: string | null;
  formattedAddress: string;
  countryCode: string | null;
}

export interface IApiCustomer {
  id: string;
  name: string;
  address: string;
  createdAt: string;
  taxId: string | null;
  phone: string | null;
  email: string | null;
  createdBy?: IApiUser;
  projectCount?: number;
  priorityId: string | null;
  contactName: string | null;
  openQuotationCount?: number;
  prioritySyncAttempts: number;
  prioritySyncedAt: string | null;
  primaryContactId?: string | null;
  prioritySyncError: string | null;
  paymentSchedule?: IPaymentStage[];
  clientKind?: ClientKindType | null;
  saleType?: SaleTypeType | null;
  paymentTerms?: PaymentTermsType | null;
  customerType: ProjectDetailFieldSetType;
  primaryContact?: ICustomerContact | null;
  prioritySyncStatus: PrioritySyncStatusType;
}

export type TCustomerSyncStatusCounts = Record<PrioritySyncStatusType, number>;

export interface IApiApartmentPage extends ICursorPage<IApiProject> {
  total: number;
}
