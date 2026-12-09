import type {
  IProjectQuestionnaire,
  IProjectQuestionnaireResponse,
} from "../interfaces/project-questionnaire.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { isRecord } from "../utilities/guards/primitive.guard";
import { httpClient, ensureResponse } from "./http-client.service";
import { QUESTIONNAIRE_LABELS } from "../constants/project-questionnaire.constant";

const isResponse = (value: unknown): value is IProjectQuestionnaireResponse =>
  isRecord(value) &&
  (value.answers === null || isRecord(value.answers)) &&
  (value.updatedAt === null || typeof value.updatedAt === "string") &&
  (value.answers === null ||
    Object.entries(value.answers).every(
      ([key, answer]) => key in QUESTIONNAIRE_LABELS && typeof answer === "string",
    ));

class ProjectQuestionnaireService {
  async get(projectId: string) {
    const endpoint = API_ENDPOINTS.projectQuestionnaire(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isResponse);
  }

  async save(projectId: string, answers: Partial<IProjectQuestionnaire>) {
    const endpoint = API_ENDPOINTS.projectQuestionnaire(projectId);
    const response = await httpClient.put<unknown>(endpoint, answers);
    return ensureResponse(endpoint, response.data, isResponse);
  }
}
export const projectQuestionnaireService = new ProjectQuestionnaireService();
