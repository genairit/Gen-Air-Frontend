import type {
  IDrawingDecision,
  IDrawingSubmission,
  IEngineeringDrawing,
} from "../../interfaces/engineering-drawing.interface";

import { QUERY_KEYS } from "../../constants/query-key.constant";
import { drawingService } from "../../services/engineering-drawing.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const listKey = (id: string) => ["engineering-drawings", id];
export const useEngineeringDrawingsQuery = (projectId: string, enabled = true) =>
  useQuery({
    queryKey: listKey(projectId),
    queryFn: () => drawingService.list(projectId),
    enabled: Boolean(projectId) && enabled,
  });

export const useDrawingMutation = (projectId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (
      input:
        | { start: true }
        | { submission: IDrawingSubmission }
        | { id: string; decision: IDrawingDecision },
    ) =>
      "start" in input
        ? drawingService.start(projectId)
        : "submission" in input
          ? drawingService.submit(projectId, input.submission)
          : drawingService.decide(projectId, input.id, input.decision),
    onSuccess: row =>
      client.setQueryData<IEngineeringDrawing[]>(listKey(projectId), list => [
        row,
        ...(list ?? []).filter(x => x.id !== row.id),
      ]),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: listKey(projectId) }),
        client.invalidateQueries({ queryKey: ["engineering-file", projectId] }),
        client.invalidateQueries({ queryKey: ["engineering-apartments"] }),
      ]),
  });
};

const refreshAll = (client: ReturnType<typeof useQueryClient>, projectId: string) =>
  Promise.all([
    client.invalidateQueries({ queryKey: listKey(projectId) }),
    client.invalidateQueries({ queryKey: QUERY_KEYS.PLANS_LIST }),
  ]);

/** Plan drawer actions that do not move the status: Drive sync, saved checklist, drift check, cancel. */
export const usePlanActions = (projectId: string) => {
  const client = useQueryClient();
  const replace = (row: IEngineeringDrawing) =>
    client.setQueryData<IEngineeringDrawing[]>(listKey(projectId), list =>
      (list ?? []).map(x => (x.id === row.id ? row : x)),
    );
  return {
    sync: useMutation({
      mutationFn: (id: string) => drawingService.sync(projectId, id),
      onSuccess: replace,
      onSettled: () => refreshAll(client, projectId),
    }),
    saveChecks: useMutation({
      mutationFn: (input: { id: string; checks: string[] }) =>
        drawingService.saveChecks(projectId, input.id, input.checks),
      onSuccess: replace,
    }),
    acknowledgeDrift: useMutation({
      mutationFn: (id: string) => drawingService.acknowledgeDrift(projectId, id),
      onSuccess: replace,
      onSettled: () => refreshAll(client, projectId),
    }),
    cancel: useMutation({
      mutationFn: (id: string) => drawingService.cancel(projectId, id),
      onSettled: () => refreshAll(client, projectId),
    }),
  };
};
