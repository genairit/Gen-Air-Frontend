import type {
  IExecutionNotesInput,
  IExecutionMarksInput,
  IExecutionTermsInput,
} from "../../interfaces/project-execution.interface";

import { QUERY_KEYS } from "../../constants/query-key.constant";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { projectExecutionService } from "../../services/project-execution.service";

export const useProjectExecutionQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectExecution(projectId),
    queryFn: () => projectExecutionService.get(projectId),
  });

export const useProjectExecutionDueQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectExecutionDue(projectId),
    queryFn: () => projectExecutionService.getDue(projectId),
  });

/** Marks go to the apartment (row) the cell belongs to; the answer refreshes the building view too. */
export const useExecutionMarksMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ rowId, input }: { rowId: string; input: IExecutionMarksInput }) =>
      projectExecutionService.setMarks(rowId, input),
    onSettled: () => client.invalidateQueries({ queryKey: QUERY_KEYS.projectExecution(projectId) }),
  });
};

export const useExecutionNotesMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ rowId, input }: { rowId: string; input: IExecutionNotesInput }) =>
      projectExecutionService.setNotes(rowId, input),
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.projectExecution(projectId) }),
  });
};

export const useExecutionTeamMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (userIds: string[]) => projectExecutionService.setTeam(projectId, userIds),
    onSuccess: data => client.setQueryData(QUERY_KEYS.projectExecution(projectId), data),
  });
};

export const useExecutionTermsMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (input: IExecutionTermsInput) => projectExecutionService.setTerms(projectId, input),
    onSuccess: data => client.setQueryData(QUERY_KEYS.projectExecution(projectId), data),
  });
};
