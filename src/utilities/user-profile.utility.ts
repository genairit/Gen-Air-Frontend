import type {
  IUserProfile,
  IFlaggedPerson,
  IUserProfileValues,
} from "../interfaces/user-profile.interface";

import { EMPTY_USER_PROFILE_VALUES } from "../constants/user-profile.constant";

export const toProfileValues = (profile: IUserProfile | null | undefined): IUserProfileValues =>
  profile
    ? {
        isConsultant: profile.isConsultant,
        isPlanApprover: profile.isPlanApprover,
        isQuoteApprover: profile.isQuoteApprover,
        signatureText: profile.signatureText ?? "",
        signatureImageUrl: profile.signatureImageUrl ?? "",
      }
    : EMPTY_USER_PROFILE_VALUES;

export const toProfilePayload = (values: IUserProfileValues): Omit<IUserProfile, "userId"> => ({
  isConsultant: values.isConsultant,
  isPlanApprover: values.isPlanApprover,
  isQuoteApprover: values.isQuoteApprover,
  signatureText: values.signatureText.trim() || null,
  signatureImageUrl: values.signatureImageUrl.trim() || null,
});

export const isProfileDirty = (a: IUserProfileValues, b: IUserProfileValues): boolean =>
  a.isConsultant !== b.isConsultant ||
  a.isPlanApprover !== b.isPlanApprover ||
  a.isQuoteApprover !== b.isQuoteApprover ||
  a.signatureText.trim() !== b.signatureText.trim() ||
  a.signatureImageUrl.trim() !== b.signatureImageUrl.trim();

export const isProfileValid = (values: IUserProfileValues): boolean => {
  const url = values.signatureImageUrl.trim();
  return url === "" || /^https:\/\/\S+$/i.test(url);
};

export type FlaggedRole = "consultant" | "quoteApprover" | "planApprover";

const FLAG_BY_ROLE: Record<FlaggedRole, keyof IFlaggedPerson> = {
  consultant: "isConsultant",
  quoteApprover: "isQuoteApprover",
  planApprover: "isPlanApprover",
};

export const namesWithRole = (people: IFlaggedPerson[] | undefined, role: FlaggedRole): string[] =>
  (people ?? []).filter(person => person[FLAG_BY_ROLE[role]] === true).map(person => person.name);

/** Quick-pick names for the "waiting for" field: consultants always, approvers for their task type. */
export const waitWhoNames = (
  people: IFlaggedPerson[] | undefined,
  taskType: "quotation" | "planning" | string,
): string[] => {
  const approverRole =
    taskType === "quotation" ? "quoteApprover" : taskType === "planning" ? "planApprover" : null;
  const names = [
    ...namesWithRole(people, "consultant"),
    ...(approverRole ? namesWithRole(people, approverRole) : []),
  ];
  return [...new Set(names)];
};
