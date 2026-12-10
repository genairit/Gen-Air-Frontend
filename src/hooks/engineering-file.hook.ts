import type { TaskType } from "../constants/task-type.constant";
import { QUERY_KEYS, QUERY_ROOTS } from "../constants/query-key.constant";
import type { ICaseItem } from "../interfaces/engineering-file.interface";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { engineeringFileService } from "../services/engineering-file.service";

export const useEngineeringFile = (projectId: string, enabled = true) => {
  const client = useQueryClient();
  const queryKey = QUERY_KEYS.engineeringFile(projectId);
  const summary = useQuery({
    enabled,
    queryKey,
    queryFn: () => engineeringFileService.get(projectId),
  });
  const start = useMutation({
    mutationFn: (type: TaskType) => engineeringFileService.start(projectId, type),
    onSuccess: () =>
      Promise.all(
        [queryKey, [QUERY_ROOTS.TASKS], [QUERY_ROOTS.TASK_COUNTS]].map(key =>
          client.invalidateQueries({ queryKey: key }),
        ),
      ),
  });
  const checklist = useMutation({
    mutationFn: ({ taskId, item }: { taskId: string; item: ICaseItem }) =>
      engineeringFileService.putItem(projectId, taskId, item),
    onSuccess: () =>
      Promise.all(
        [queryKey, [QUERY_ROOTS.TASKS]].map(key => client.invalidateQueries({ queryKey: key })),
      ),
  });
  const removeItem = useMutation({
    mutationFn: ({ taskId, itemId }: { taskId: string; itemId: string }) =>
      engineeringFileService.deleteItem(projectId, taskId, itemId),
    onSuccess: () =>
      Promise.all(
        [queryKey, [QUERY_ROOTS.TASKS]].map(key => client.invalidateQueries({ queryKey: key })),
      ),
  });
  const setHandler = useMutation({
    mutationFn: ({ kind, userId }: { kind: "case" | "billing"; userId: string | null }) =>
      engineeringFileService.setHandler(projectId, kind, userId),
    onSuccess: () =>
      Promise.all(
        [queryKey, [QUERY_ROOTS.TASKS], [QUERY_ROOTS.TASK_COUNTS]].map(key =>
          client.invalidateQueries({ queryKey: key }),
        ),
      ),
  });
  return { summary, start, checklist, removeItem, setHandler };
};
