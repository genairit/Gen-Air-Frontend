import { useMemo } from "react";
import { useDebouncedValue } from "../debounced-value.hook";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { customerService } from "../../services/customer.service";
import type { ICustomerQuery } from "../../interfaces/api-request.interface";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ICustomerDuplicateQuery } from "../../interfaces/customer.interface";

const DUPLICATE_LOOKUP_DELAY_MS = 500;

export const useCustomersQuery = (query: ICustomerQuery) =>
  useQuery({
    queryKey: QUERY_KEYS.customers(query),
    queryFn: () => customerService.getByFilter(query),
  });

/** Existing customers that look like the form's details; waits until the user stops typing. */
export const useCustomerDuplicatesQuery = (query: ICustomerDuplicateQuery) => {
  const key = useDebouncedValue(JSON.stringify(query), DUPLICATE_LOOKUP_DELAY_MS);
  const settled = useMemo<ICustomerDuplicateQuery>(() => JSON.parse(key), [key]);
  const hasDetails = Boolean(settled.name || settled.phone || settled.email || settled.taxId);

  return useQuery({
    enabled: hasDetails,
    queryKey: QUERY_KEYS.customerDuplicates(settled),
    queryFn: () => customerService.findDuplicates(settled),
  });
};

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
