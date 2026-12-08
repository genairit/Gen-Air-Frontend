export interface IUserProfile {
  userId: string;
  isConsultant: boolean;
  isPlanApprover: boolean;
  isQuoteApprover: boolean;
  signatureText: string | null;
  signatureImageUrl: string | null;
}

export interface IUserProfileValues {
  isConsultant: boolean;
  signatureText: string;
  isPlanApprover: boolean;
  isQuoteApprover: boolean;
  signatureImageUrl: string;
}

export interface IFlaggedPerson {
  userId: string;
  name: string;
  isConsultant: boolean;
  isPlanApprover: boolean;
  isQuoteApprover: boolean;
}
