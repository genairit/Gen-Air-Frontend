import {
  toCustomerDetailValues,
  toCustomerDetailsPayload,
  createEmptyCustomerDetailValues,
} from "./customer-details.utility";

import type {
  TRoleAssignees,
  IProjectFormValues,
  IProjectSubmission,
} from "../interfaces/project.interface";

import { toOptionalText } from "./text.utility";
import { BOARD_COPY } from "../constants/board.constant";
import { toStageNotePayload } from "./stage-reason.utility";
import { mapProjectMemberRoles } from "./user-role.utility";
import { USER_ROLES } from "../constants/user-role.constant";
import { toLightingPayload } from "./project-constraints.utility";
import type { IProjectPayload } from "../interfaces/api-request.interface";
import type { IApiProject, IApiProjectStage } from "../interfaces/api.interface";
import { PROJECT_MEMBER_ROLES, type ProjectMemberRoleType } from "../constants/user-role.constant";
import { toIntakeValues, toIntakePayload, createEmptyIntakeValues } from "./project-intake.utility";

const createEmptyAssignees = (): TRoleAssignees => mapProjectMemberRoles(() => null);

const findMemberUserId = (project: IApiProject, role: ProjectMemberRoleType) =>
  project.members?.find(member => member.role === role)?.userId ?? null;

const toAssignees = (project: IApiProject): TRoleAssignees =>
  mapProjectMemberRoles(role => findMemberUserId(project, role));

export const toProjectFormValues = (project: IApiProject | null): IProjectFormValues => {
  if (!project) {
    return {
      name: "",
      notes: "",
      stageNote: "",
      hasGeneralLightingCeilingLowering: false,
      generalLightingCeilingLoweringHeight: "",
      isTama: false,
      tamaNotes: "",
      typeId: null,
      stageId: null,
      customerId: null,
      assignees: createEmptyAssignees(),
      ...createEmptyIntakeValues(),
      customerDetails: createEmptyCustomerDetailValues(),
    };
  }

  return {
    name: project.name,
    notes: project.notes ?? "",
    stageNote: "",
    hasGeneralLightingCeilingLowering: project.hasGeneralLightingCeilingLowering ?? false,
    generalLightingCeilingLoweringHeight:
      project.generalLightingCeilingLoweringHeight?.toString() ?? "",
    isTama: project.isTama ?? false,
    tamaNotes: project.tamaNotes ?? "",
    stageId: project.stageId,
    typeId: project.projectTypeId,
    customerId: project.customerId,
    assignees: toAssignees(project),
    ...toIntakeValues(project),
    customerDetails: toCustomerDetailValues(project),
  };
};

const toMemberAssignments = (assignees: TRoleAssignees) =>
  PROJECT_MEMBER_ROLES.flatMap(role => {
    const userId = assignees[role];

    return userId ? [{ role, userId }] : [];
  });

export const canSubmitProjectForm = (values: IProjectFormValues) =>
  Boolean(values.name.trim()) && Boolean(values.typeId);

export const countMissingCustomer = (values: IProjectFormValues) => (values.customerId ? 0 : 1);

export const toProjectPayload = ({
  values,
  canHaveApartments,
  fieldSet,
  originalIntake,
  originalStageId = null,
}: IProjectSubmission): IProjectPayload | null => {
  if (!values.typeId || !values.customerId) {
    return null;
  }

  return {
    ...toCustomerDetailsPayload(values.customerDetails, fieldSet),
    ...toIntakePayload(values, originalIntake),
    ...toLightingPayload(values),
    isTama: values.isTama,
    tamaNotes: values.isTama ? toOptionalText(values.tamaNotes) : null,
    name: values.name.trim(),
    notes: toOptionalText(values.notes),
    projectTypeId: values.typeId,
    customerId: values.customerId,
    members: toMemberAssignments(values.assignees).filter(
      member => !canHaveApartments || member.role !== USER_ROLES.ENGINEER,
    ),
    ...(values.stageId ? { stageId: values.stageId } : {}),
    ...toStageNotePayload({ values, originalStageId }),
  };
};

export const formatVisibleProjects = ({ visible, total }: { visible: number; total: number }) =>
  `מציג ${visible} מתוך ${total} תיקים · ${BOARD_COPY.AUTO_LOAD_NOTE}`;

export const findStageByName = (stages: IApiProjectStage[], name: string | null) =>
  stages.find(stage => stage.name === name) ?? null;
