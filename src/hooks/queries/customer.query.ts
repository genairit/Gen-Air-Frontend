import { QUERY_KEYS } from "../../constants/query-key.constant";
import { customerService } from "../../services/customer.service";
import type { ICustomerQuery } from "../../interfaces/api-request.interface";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useCustomersQuery = (query: ICustomerQuery) =>
  useQuery({
    queryKey: QUERY_KEYS.customers(query),
    queryFn: () => customerService.getByFilter(query),
  });

export const useCustomerSyncStatusCountsQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.CUSTOMER_SYNC_STATUS_COUNTS,
    queryFn: () => customerService.getSyncStatusCounts(),
  });

export const useCustomerQuery = (customerId: string | null) =>
  useQuery({
    enabled: Boolean(customerId),
    queryKey: QUERY_KEYS.customer(customerId ?? ""),
    queryFn: () => customerService.getById(customerId ?? ""),
  });

export const useMergeCustomerMutation = (customerId: string) => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (duplicateId: string) => customerService.merge(customerId, duplicateId),
    // links of every kind moved to this customer, so any cached list may be stale
    onSettled: () => client.invalidateQueries(),
  });
};
