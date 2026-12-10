import { financeService } from "../../services/finance.service";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import type { ICollectionPatch } from "../../interfaces/finance.interface";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useFinanceQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.FINANCE, queryFn: () => financeService.list() });

export const useFinanceMonthlyQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.FINANCE_MONTHLY,
    queryFn: () => financeService.monthly(),
  });

export const useUpdateCollectionMutation = (projectId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (patch: ICollectionPatch) => financeService.updateCollection(projectId, patch),
    onSuccess: () => client.invalidateQueries({ queryKey: QUERY_KEYS.FINANCE }),
  });
};
