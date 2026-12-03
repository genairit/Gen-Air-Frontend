import type {
  IDrawingDecision,
  IDrawingSubmission,
  IEngineeringDrawing,
} from "../../interfaces/engineering-drawing.interface";

import { drawingService } from "../../services/engineering-drawing.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const listKey = (id: string) => ["engineering-drawings", id];
export const useEngineeringDrawingsQuery = (projectId: string, enabled = true) =>
  useQuery({
    queryKey: listKey(projectId),
    queryFn: () => drawingService.list(projectId),
    enabled: Boolean(projectId) && enabled,
  });
export const useDrawingOrders = (projectId: string, enabled: boolean) =>
  useQuery({
    queryKey: ["drawing-orders", projectId],
    queryFn: () => drawingService.orders(projectId),
    enabled,
  });

export const useDrawingMutation = (projectId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (
      input: { submission: IDrawingSubmission } | { id: string; decision: IDrawingDecision },
    ) =>
      "submission" in input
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
