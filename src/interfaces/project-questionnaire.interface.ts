export interface IProjectQuestionnaire {
  tenantChanges: string;
  lightingLowering: string;
  mamad: string;
  standardBrand: string;
  payWith: string;
  payHow: string;
  sprinklers: string;
  special: string;
  coordinatorName: string;
  coordinatorPhone: string;
}

export type ProjectQuestionnaireKeyType = keyof IProjectQuestionnaire;

export interface IProjectQuestionnaireResponse {
  answers: Partial<IProjectQuestionnaire> | null;
  updatedAt: string | null;
}
