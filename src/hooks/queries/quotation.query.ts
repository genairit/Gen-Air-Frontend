import {
  QUOTATION_QUERY_KEY,
  QUOTATION_COUNTS_KEY,
  QUOTATION_PROJECTS_KEY,
  QUOTATION_CATALOGUE_KEY,
  QUOTATION_SALES_AGENTS_KEY,
} from "../../constants/quotation.constant";

import type {
  ICatalogueItem,
  IQuotationPage,
  IQuotationSalesAgent,
  IProjectQuotationPage,
  IQuotationProjectChoice,
} from "../../interfaces/quotation.interface";

import { useSessionUser } from "../../store/session.store";
import type { UseQueryResult } from "@tanstack/react-query";
import { PERMISSIONS } from "../../constants/permission.constant";
import { hasPermission } from "../../utilities/permission.utility";
import { quotationService } from "../../services/quotation.service";
import type { TQuotationStatus } from "../../constants/quotation.constant";
import { AuthorizationContext } from "../../managers/authorization-context.manager";
import { QUOTATION_SHARING_KEYS } from "../../constants/quotation-sharing.constant";
import { refreshEngineeringFileActions } from "../../actions/engineering-file.action";
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useQuotationCatalogueQuery = (
  query: { [parameter: string]: string | number },
  enabled: boolean,
): UseQueryResult<ICatalogueItem[], Error> => {
  const user = useSessionUser();
  return useQuery({
    queryKey: [QUOTATION_CATALOGUE_KEY, user?.id ?? null, query],
    queryFn: () => quotationService.catalogue(query),
    enabled,
  });
};
export const useQuotationProjectChoices = (
  customerId: string,
  search: string,
): UseQueryResult<IQuotationProjectChoice[], Error> =>
  useQuery({
    queryKey: [QUOTATION_PROJECTS_KEY, customerId, search],
    queryFn: () => quotationService.projectChoices(customerId, search),
  });
export const useQuotationApartmentOptionsQuery = (quotationId: string, enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: QUOTATION_SHARING_KEYS.apartmentOptions(quotationId),
    queryFn: () => quotationService.apartmentOptions(quotationId),
  });
export const useProjectQuotationsQuery = (projectId: string, enabled = true) =>
  useInfiniteQuery({
    enabled,
    initialPageParam: null as string | null,
    getNextPageParam: (page: IProjectQuotationPage) => page.nextCursor,
    queryKey: QUOTATION_SHARING_KEYS.projectQuotations(projectId),
    queryFn: ({ pageParam }) => quotationService.projectQuotations(projectId, pageParam),
  });
export const useQuotationListQuery = (
  search: string,
  status: TQuotationStatus | null,
  mine: boolean,
  archived = false,
  followUp = false,
) =>
  useInfiniteQuery({
    initialPageParam: null as string | null,
    getNextPageParam: (page: IQuotationPage) => page.nextCursor,
    queryKey: [...QUOTATION_QUERY_KEY, "list", search, status, mine, archived, followUp],
    queryFn: ({ pageParam }) =>
      quotationService.list({ search, status, mine, archived, followUp, batchCursor: pageParam }),
  });
export const useQuotationStatusCountsQuery = (search: string, mine: boolean, archived = false) =>
  useQuery({
    queryKey: [...QUOTATION_COUNTS_KEY, search, mine, archived],
    queryFn: () => quotationService.statusCounts(search, mine, archived),
  });
export const useQuotationSalesAgentsQuery = (): UseQueryResult<IQuotationSalesAgent[], Error> => {
  const user = useSessionUser();
  return useQuery({
    queryKey: [...QUOTATION_SALES_AGENTS_KEY, user?.id ?? null],
    queryFn: quotationService.salesAgents,
    enabled:
      hasPermission(user, PERMISSIONS.QUOTATIONS_READ) &&
      hasPermission(user, PERMISSIONS.EMPLOYEES_READ),
  });
};

export const useCreateProjectQuotation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: quotationService.create,
    onMutate: () => new AuthorizationContext(),
    onSuccess: async (_quotation, input, authorization) => {
      authorization.assertCurrent();
      await Promise.all([
        refreshEngineeringFileActions(client),
        client.invalidateQueries({ queryKey: QUOTATION_QUERY_KEY }),
        client.invalidateQueries({
          queryKey: QUOTATION_SHARING_KEYS.projectQuotations(input.projectId),
        }),
      ]);
      authorization.assertCurrent();
    },
  });
};
