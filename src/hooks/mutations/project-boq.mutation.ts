import { QUERY_KEYS } from "../../constants/query-key.constant";
import { projectBoqService } from "../../services/project-boq.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PURCHASE_BILL_QUERY_KEYS } from "../../constants/project-boq.constant";
import { toPurchaseBillSaveLines } from "../../utilities/purchase-bill-draft.utility";
import type { IProjectBoq, IPurchaseBillDraftLine } from "../../interfaces/project-boq.interface";

interface IPurchaseBillSaveInput {
  revision: number;
  lines: IPurchaseBillDraftLine[];
}

const useStorePurchaseBill = (projectId: string) => {
  const queryClient = useQueryClient();

  return async (bill: IProjectBoq | null): Promise<void> => {
    queryClient.setQueryData(PURCHASE_BILL_QUERY_KEYS.BILL(projectId), bill);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.projectBoqDocuments(projectId) }),
      queryClient.invalidateQueries({ queryKey: PURCHASE_BILL_QUERY_KEYS.WORKSPACE(projectId) }),
    ]);
  };
};

export const useCreatePurchaseBillMutation = (projectId: string) => {
  const store = useStorePurchaseBill(projectId);

  return useMutation({
    mutationFn: () => projectBoqService.create(projectId),
    onSuccess: store,
  });
};

export const useDeletePurchaseBillMutation = (projectId: string) => {
  const store = useStorePurchaseBill(projectId);

  return useMutation({
    mutationFn: () => projectBoqService.remove(projectId),
    onSuccess: () => store(null),
  });
};

export const useSavePurchaseBillMutation = (projectId: string) => {
  const store = useStorePurchaseBill(projectId);

  return useMutation({
    mutationFn: ({ revision, lines }: IPurchaseBillSaveInput) =>
      projectBoqService.replaceLines(projectId, revision, toPurchaseBillSaveLines(lines)),
    onSuccess: store,
  });
};

export const useExportPurchaseBillMutation = (projectId: string) =>
  useMutation({
    mutationFn: (revision: number) => projectBoqService.exportToDrive(projectId, revision),
  });
