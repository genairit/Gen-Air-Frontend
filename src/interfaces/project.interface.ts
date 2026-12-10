import type { ReactNode } from "react";
import type { IconNameType } from "../constants/icon.constant";
import type { CustomerDetailFieldType } from "./api.interface";
import type { ProjectMemberRoleType } from "../constants/user-role.constant";
import type { FolderContentStatusType } from "../constants/drive-folder.constant";
import type { ProjectDetailFieldSetType } from "../constants/project-detail-field-set.constant";

export interface IProjectSummary {
  id: string;
  code: string;
  name: string;
  type: string;
  updatedLabel: string;
  teamInitials: string[];
  progress: number | null;
  apartmentsLabel: string | null;
}

export type TRoleAssignees = Record<ProjectMemberRoleType, string | null>;

export type TCustomerDetailValues = Record<CustomerDetailFieldType, string>;

export interface ITypeSwitchSummary {
  kept: CustomerDetailFieldType[];
  hidden: CustomerDetailFieldType[];
  needed: CustomerDetailFieldType[];
}

export interface ITypeSwitch {
  fromTypeId: string;
  summary: ITypeSwitchSummary;
}

export interface IVerifiedAddress {
  placeId: string;
  city: string | null;
  formattedAddress: string;
}

export interface IProjectIntakeValues {
  address: IVerifiedAddress | null;
}

export interface IProjectLightingFormValues {
  hasGeneralLightingCeilingLowering: boolean;
  generalLightingCeilingLoweringHeight: string;
}

export interface IProjectTamaFormValues {
  isTama: boolean;
  tamaNotes: string;
}

export interface IProjectFormValues
  extends IProjectIntakeValues,
    IProjectLightingFormValues,
    IProjectTamaFormValues {
  name: string;
  notes: string;
  stageNote: string;
  typeId: string | null;
  stageId: string | null;
  customerId: string | null;
  assignees: TRoleAssignees;
  customerDetails: TCustomerDetailValues;
}

export interface IProjectSubmission {
  values: IProjectFormValues;
  canHaveApartments: boolean;
  originalStageId?: string | null;
  existingDriveFolder?: string | null;
  fieldSet: ProjectDetailFieldSetType | null;
  originalIntake: IProjectIntakeValues | null;
  contacts?: { contactId: string; role: string | null; isPrimary: boolean }[];
}

export interface IBoardColumn {
  title: string;
  stageId: string;
  dotColor: string;
}

export interface IProjectFile {
  id: string;
  url: string;
  name: string;
  meta: string;
  icon?: IconNameType;
}

export interface ITimelineFileLink {
  href: string;
  label: string;
}

export type ProjectTimelineKindType = "stage" | "task" | "quotation" | "note";

/** One line of the project's merged history as the server sends it. */
export interface IProjectTimelineEntry {
  id: string;
  at: string;
  subject: string;
  toStatus: string | null;
  actorName: string | null;
  fromStatus: string | null;
  kind: ProjectTimelineKindType;
}

export interface ITimelineEntry {
  id: string;
  date: string;
  label: string;
  author: string;
  dotColor: string;
  badge?: ReactNode;
  note?: string | null;
  detail?: string | null;
  isHighlighted?: boolean;
  fileLink?: ITimelineFileLink | null;
}

export interface IStageMove {
  stageId: string;
  note?: string | null;
}

export interface IProjectFolder {
  id: string;
  name: string;
  icon?: IconNameType;
  fileCount: number | null;
  contentStatus: FolderContentStatusType;
}

export interface IProjectTypeOption {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  icon?: IconNameType;
}

export interface IStatusStage {
  id: string;
  tag: string;
  name: string;
  description: string;
}

export interface IChecklistTask {
  id: string;
  label: string;
}
