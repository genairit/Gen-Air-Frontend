import type { IUserProfileValues } from "../interfaces/user-profile.interface";

export const EMPTY_USER_PROFILE_VALUES: IUserProfileValues = {
  isConsultant: false,
  isPlanApprover: false,
  isQuoteApprover: false,
  signatureText: "",
  signatureImageUrl: "",
};

export const USER_PROFILE_COPY = {
  TITLE: "הגדרות מסמכים ואישורים",
  CONSULTANT: "יועץ (ניתן לשיוך בתהליכי הצעה)",
  QUOTE_APPROVER: "מאשר הצעות מחיר",
  PLAN_APPROVER: "מאשר תוכניות",
  SIGNATURE_TEXT: "חתימה בטקסט",
  SIGNATURE_TEXT_HINT: "מופיעה בתחתית הצעות ומסמכים שהעובד שולח",
  SIGNATURE_IMAGE: "קישור לתמונת חתימה",
  SIGNATURE_IMAGE_HINT: "כתובת https של תמונה (אופציונלי)",
  LOADING: "טוען הגדרות…",
  LOAD_ERROR: "טעינת ההגדרות נכשלה",
} as const;
