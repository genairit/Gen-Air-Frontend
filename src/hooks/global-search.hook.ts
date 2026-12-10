import {
  joinSubtitle,
  isSearchable,
  buildSearchSections,
  normalizeSearchQuery,
  type IGlobalSearchResult,
} from "../utilities/global-search.utility";

import {
  GLOBAL_SEARCH_GROUPS,
  GLOBAL_SEARCH_DEBOUNCE_MS,
} from "../constants/global-search.constant";

import { useMemo } from "react";
import { generatePath } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSessionUser } from "../store/session.store";
import { useDebouncedValue } from "./debounced-value.hook";
import { ROUTE_PATHS } from "../constants/routes.constant";
import { projectService } from "../services/project.service";
import { PERMISSIONS } from "../constants/permission.constant";
import { customerService } from "../services/customer.service";
import { hasPermission } from "../utilities/permission.utility";
import { catalogueService } from "../services/catalogue.service";
import { quotationService } from "../services/quotation.service";
import { contactDirectoryService } from "../services/contact-directory.service";

const settled = async <TValue>(task: () => Promise<TValue[]>): Promise<TValue[]> => {
  try {
    return await task();
  } catch {
    return [];
  }
};

export const useGlobalSearch = (rawQuery: string) => {
  const user = useSessionUser();
  const query = useDebouncedValue(normalizeSearchQuery(rawQuery), GLOBAL_SEARCH_DEBOUNCE_MS);
  const enabled = isSearchable(query);
  const canCustomers = hasPermission(user, PERMISSIONS.CUSTOMERS_READ);
  const canProjects = hasPermission(user, PERMISSIONS.PROJECTS_READ);
  const canQuotations = hasPermission(user, PERMISSIONS.QUOTATIONS_READ);

  const { data, isFetching } = useQuery({
    enabled,
    staleTime: 15_000,
    queryKey: ["global-search", query, canCustomers, canProjects, canQuotations],
    queryFn: async ({ signal }) => {
      const [customers, contacts, projects, apartments, quotations, catalogue] = await Promise.all([
        canCustomers
          ? settled(() => customerService.getByFilter({ search: query, prioritySyncStatus: null }))
          : [],
        canCustomers ? settled(() => contactDirectoryService.search(query, signal)) : [],
        canProjects
          ? settled(() =>
              projectService.getByFilter({ search: query, managerId: null, projectTypeId: null }),
            )
          : [],
        canProjects ? settled(() => projectService.searchApartments(query, signal)) : [],
        canQuotations
          ? settled(
              async () =>
                (await quotationService.list({ search: query, batchCursor: null, status: null }))
                  .items,
            )
          : [],
        canQuotations
          ? settled(
              async () =>
                (
                  await catalogueService.list(
                    {
                      brand: "",
                      system: "",
                      category: "",
                      search: query,
                      canManage: false,
                      pricedOnly: false,
                    },
                    null,
                    signal,
                  )
                ).items,
            )
          : [],
      ]);

      const results: IGlobalSearchResult[] = [
        ...customers.map(customer => ({
          id: customer.id,
          title: customer.name,
          group: GLOBAL_SEARCH_GROUPS.CUSTOMERS,
          subtitle: joinSubtitle([customer.phone, customer.address]),
          to: generatePath(ROUTE_PATHS.CUSTOMER, { customerId: customer.id }),
        })),
        ...contacts.map(contact => ({
          id: contact.id,
          title: contact.name,
          group: GLOBAL_SEARCH_GROUPS.CONTACTS,
          subtitle: joinSubtitle([contact.role, contact.phone, contact.email]),
          to: contact.customerId
            ? generatePath(ROUTE_PATHS.CUSTOMER, { customerId: contact.customerId })
            : ROUTE_PATHS.CONTACTS,
        })),
        ...projects.map(project => ({
          id: project.id,
          title: project.name,
          group: GLOBAL_SEARCH_GROUPS.PROJECTS,
          subtitle: joinSubtitle([project.customer?.name, project.code]),
          to: generatePath(ROUTE_PATHS.PROJECT, { projectId: project.id }),
        })),
        ...apartments.map(apartment => ({
          id: apartment.id,
          group: GLOBAL_SEARCH_GROUPS.APARTMENTS,
          title: joinSubtitle([apartment.buildingName, apartment.name]),
          subtitle: joinSubtitle([apartment.tenantName]),
          to: generatePath(ROUTE_PATHS.APARTMENT, {
            projectId: apartment.buildingId,
            apartmentId: apartment.id,
          }),
        })),
        ...quotations.map(quotation => ({
          id: quotation.id,
          title: quotation.number,
          group: GLOBAL_SEARCH_GROUPS.QUOTATIONS,
          subtitle: joinSubtitle([quotation.customerName, quotation.projectName]),
          to: generatePath(ROUTE_PATHS.QUOTATION, { quotationId: quotation.id }),
        })),
        ...catalogue.map(item => ({
          id: item.id,
          title: item.sku,
          group: GLOBAL_SEARCH_GROUPS.CATALOGUE,
          subtitle: joinSubtitle([item.brand, item.description]),
          to: `${ROUTE_PATHS.CATALOGUE}?search=${encodeURIComponent(item.sku)}`,
        })),
      ];

      return results;
    },
  });

  const sections = useMemo(() => buildSearchSections(enabled ? (data ?? []) : []), [data, enabled]);

  return { sections, enabled, isFetching };
};
