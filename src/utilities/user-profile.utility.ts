import { EMPTY_USER_PROFILE_VALUES } from "../constants/user-profile.constant";
import type { IUserProfile, IUserProfileValues } from "../interfaces/user-profile.interface";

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
