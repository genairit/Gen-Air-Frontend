import { QUERY_KEYS } from "../../constants/query-key.constant";
import { entityLogService } from "../../services/entity-log.service";
import type { TEntityLogType } from "../../interfaces/entity-log.interface";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useEntityLogQuery = (entityType: TEntityLogType, entityId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.entityLog(entityType, entityId),
    queryFn: () => entityLogService.list(entityType, entityId),
  });

export const useAddEntityNote = (entityType: TEntityLogType, entityId: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => entityLogService.addNote(entityType, entityId, text),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: QUERY_KEYS.entityLog(entityType, entityId) }),
  });
};
