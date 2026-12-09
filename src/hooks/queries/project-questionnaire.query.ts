import { QUERY_KEYS } from "../../constants/query-key.constant";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectQuestionnaireService } from "../../services/project-questionnaire.service";
import type { IProjectQuestionnaire } from "../../interfaces/project-questionnaire.interface";

export const useProjectQuestionnaireQuery = (projectId: string | null, enabled = true) =>
  useQuery({
    enabled: enabled && Boolean(projectId),
    queryKey: QUERY_KEYS.projectQuestionnaire(projectId ?? ""),
    queryFn: () => projectQuestionnaireService.get(projectId ?? ""),
  });

export const useSaveProjectQuestionnaireMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (answers: Partial<IProjectQuestionnaire>) =>
      projectQuestionnaireService.save(projectId, answers),
    onSuccess: data => client.setQueryData(QUERY_KEYS.projectQuestionnaire(projectId), data),
  });
};
