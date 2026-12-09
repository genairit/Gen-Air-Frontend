import { QUERY_KEYS } from "../../constants/query-key.constant";
import { unseenOrdersService } from "../../services/unseen-orders.service";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useUnseenOrdersQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.UNSEEN_ORDERS, queryFn: () => unseenOrdersService.list() });

export const useMarkOrderSeenMutation = () => {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => unseenOrdersService.markSeen(id),
    onSuccess: () => cache.invalidateQueries({ queryKey: QUERY_KEYS.UNSEEN_ORDERS }),
  });
};
