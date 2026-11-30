import type {
  IPurchaseBillExport,
  IPurchaseBillDraftLine,
} from "../../interfaces/project-boq.interface";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../utilities/api-error.utility";
import { projectBoqService } from "../../services/project-boq.service";
import { toPurchaseBillSaveLines } from "../../utilities/purchase-bill-draft.utility";

interface IPurchaseBillSaveInput {
  revision: number;
  lines: IPurchaseBillDraftLine[];
}

interface IPurchaseBillSaveResult {
  exportError: string | null;
  exported: IPurchaseBillExport | null;
}

export const PURCHASE_BILL_QUERY_KEYS = {
  BILL: (projectId: string) => ["project-boq", projectId],
  WORKSPACE: (projectId: string) => ["purchase-workspace", projectId],
} as const;

const exportBill = async (
  projectId: string,
  revision: number,
): Promise<IPurchaseBillSaveResult> => {
  try {
    const exported = await projectBoqService.exportToDrive(projectId, revision);

    return { exported, exportError: null };
  } catch (error) {
    return { exported: null, exportError: getApiErrorMessage(error) };
  }
};

export const usePurchaseBillSave = (projectId: string, canExport: boolean) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      revision,
      lines,
    }: IPurchaseBillSaveInput): Promise<IPurchaseBillSaveResult> => {
      const saved = await projectBoqService.replaceLines(
        projectId,
        revision,
        toPurchaseBillSaveLines(lines),
      );
      queryClient.setQueryData(PURCHASE_BILL_QUERY_KEYS.BILL(projectId), saved);
      await queryClient.invalidateQueries({
        queryKey: PURCHASE_BILL_QUERY_KEYS.WORKSPACE(projectId),
      });

      if (!canExport) {
        return { exported: null, exportError: null };
      }

      return exportBill(projectId, saved.revision);
    },
  });
};
