import { QUESTIONNAIRE_LABELS } from "../constants/project-questionnaire.constant";
import type { IProjectQuestionnaire } from "../interfaces/project-questionnaire.interface";

/** The building's fixed answers as short lines for an apartment (the prototype's bldFacts). */
export const questionnaireFacts = (answers: Partial<IProjectQuestionnaire> | null): string[] => {
  if (!answers) return [];
  const facts: string[] = [];

  if (answers.mamad) facts.push(`${QUESTIONNAIRE_LABELS.mamad}: ${answers.mamad}`);
  if (answers.standardBrand) facts.push(`חברה בסטנדרט: ${answers.standardBrand}`);
  if (answers.payWith) {
    facts.push(`תשלום ${answers.payWith}${answers.payHow ? ` – ${answers.payHow}` : ""}`);
  }
  if (answers.sprinklers) facts.push(`ספרינקלרים: ${answers.sprinklers}`);
  if (answers.tenantChanges)
    facts.push(`${QUESTIONNAIRE_LABELS.tenantChanges}: ${answers.tenantChanges}`);
  if (answers.lightingLowering)
    facts.push(`${QUESTIONNAIRE_LABELS.lightingLowering}: ${answers.lightingLowering}`);
  if (answers.coordinatorName) {
    facts.push(
      `${QUESTIONNAIRE_LABELS.coordinatorName}: ${answers.coordinatorName}${answers.coordinatorPhone ? ` · ${answers.coordinatorPhone}` : ""}`,
    );
  }
  if (answers.special) facts.push(answers.special);

  return facts;
};

/** Empty answers are not stored; this is what the form sends. */
export const cleanAnswers = (
  draft: Partial<IProjectQuestionnaire>,
): Partial<IProjectQuestionnaire> =>
  Object.fromEntries(
    Object.entries(draft).filter(([, value]) => typeof value === "string" && value.trim() !== ""),
  );
