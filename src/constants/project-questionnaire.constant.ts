import type { ProjectQuestionnaireKeyType } from "../interfaces/project-questionnaire.interface";

export const MAMAD_OPTIONS = [
  'עומ"ר',
  'אין התקן (מיזוג בתוך הממ"ד לאחר קבלת מפתח)',
  "לפי תוכנית סטנדרט",
];
export const PAY_WITH_OPTIONS = ["מול הלקוח (הדייר)", "מול שינויי דיירים", "מול היזם"];
export const SPRINKLER_OPTIONS = ["כן", "לא", "לא ידוע"];

export const QUESTIONNAIRE_LABELS: Record<ProjectQuestionnaireKeyType, string> = {
  tenantChanges: "אחראי/ת שינויי דיירים",
  lightingLowering: "הנמכה לתאורה",
  mamad: 'התקן ממ"ד',
  standardBrand: "חברת מיזוג סטנדרט",
  payWith: "התשלום מול",
  payHow: "איך מתבצע התשלום",
  sprinklers: "ספרינקלרים בדירה",
  special: "מלל חופשי",
  coordinatorName: "איש קשר מתאם בבניין",
  coordinatorPhone: "טלפון המתאם",
};

export const QUESTIONNAIRE_COPY = {
  TITLE: "שאלון פרויקט",
  SUBTITLE: "התשובות מופיעות בכל דירה בבניין, ליד הערות הבניין.",
  SAVE: "שמירת השאלון",
  COPY_FROM: "העתקה מפרויקט אחר",
  COPY_NONE: "בחירת בניין להעתקה",
  COPY_BUTTON: "העתקת התשובות",
  COPY_EMPTY: "לבניין שנבחר אין שאלון שמור",
  COPY_HINT: "התשובות עוברות לטופס; הן נשמרות רק אחרי שמירת השאלון.",
  SAVED: "השאלון נשמר",
  LOAD_ERROR: "טעינת השאלון נכשלה",
  NOT_ANSWERED: "לא נבחר",
  FACTS_TITLE: "שאלון הבניין",
  MISSING_TITLE: "חובה למלא שאלון פרויקט",
  MISSING_LINE: "השאלון עוד לא מולא. פותחים את פרטי הפרויקט בראש העמוד ועונים על שאלות הפרויקט.",
} as const;
