import type {
  IMilestoneInput,
  IProjectBillInput,
  IAgreedPriceInput,
  IDeveloperOrderInput,
  IBuildingDeveloperDetailsInput,
} from "../../interfaces/project-billing.interface";

import { QUERY_KEYS } from "../../constants/query-key.constant";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { projectBillingService } from "../../services/project-billing.service";

const useRefreshBilling = (projectId: string) => {
  const queryClient = useQueryClient();

  return (): Promise<void> =>
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projectBilling(projectId) });
};

export const useUpdateBuildingDetailsMutation = (projectId: string) =>
  useMutation({
    mutationFn: (input: IBuildingDeveloperDetailsInput) =>
      projectBillingService.updateBuildingDetails(projectId, input),
    onSuccess: useRefreshBilling(projectId),
  });

export const useSetAgreedPricesMutation = (projectId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (prices: IAgreedPriceInput[]) =>
      projectBillingService.setAgreedPrices(projectId, prices),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projectBilling(projectId) });
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.allApartments(projectId) });
    },
  });
};

export const useReplaceMilestonesMutation = (projectId: string) =>
  useMutation({
    mutationFn: (milestones: IMilestoneInput[]) =>
      projectBillingService.replaceMilestones(projectId, milestones),
    onSuccess: useRefreshBilling(projectId),
  });

export const useCreateDeveloperOrderMutation = (projectId: string) =>
  useMutation({
    mutationFn: (input: IDeveloperOrderInput) =>
      projectBillingService.createOrder(projectId, input),
    onSuccess: useRefreshBilling(projectId),
  });

export const useUpdateDeveloperOrderMutation = (projectId: string) =>
  useMutation({
    mutationFn: ({ orderId, input }: { orderId: string; input: IDeveloperOrderInput }) =>
      projectBillingService.updateOrder(projectId, orderId, input),
    onSuccess: useRefreshBilling(projectId),
  });

export const useDeleteDeveloperOrderMutation = (projectId: string) =>
  useMutation({
    mutationFn: (orderId: string) => projectBillingService.deleteOrder(projectId, orderId),
    onSuccess: useRefreshBilling(projectId),
  });

export const useCreateBillMutation = (projectId: string) =>
  useMutation({
    mutationFn: (input: IProjectBillInput) => projectBillingService.createBill(projectId, input),
    onSuccess: useRefreshBilling(projectId),
  });

export const useUpdateBillMutation = (projectId: string) =>
  useMutation({
    mutationFn: ({ billId, input }: { billId: string; input: IProjectBillInput }) =>
      projectBillingService.updateBill(projectId, billId, input),
    onSuccess: useRefreshBilling(projectId),
  });

export const useDeleteBillMutation = (projectId: string) =>
  useMutation({
    mutationFn: (billId: string) => projectBillingService.deleteBill(projectId, billId),
    onSuccess: useRefreshBilling(projectId),
  });
