import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { projectBillingService } from "../../services/project-billing.service";

export const useProjectDeveloperOrdersQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectDeveloperOrders(projectId),
    queryFn: () => projectBillingService.listOrders(projectId),
  });

export const useProjectBillingQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectBills(projectId),
    queryFn: () => projectBillingService.getBilling(projectId),
  });
