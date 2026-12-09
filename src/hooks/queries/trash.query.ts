import { trashService } from "../../services/trash.service";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import type { TrashKindType } from "../../interfaces/trash.interface";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useTrashQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.TRASH, queryFn: () => trashService.list() });

export const useRestoreTrashMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ kind, id }: { kind: TrashKindType; id: string }) =>
      trashService.restore(kind, id),
    onSettled: () => client.invalidateQueries({ queryKey: QUERY_KEYS.TRASH }),
  });
};
