import { useMutation } from "@tanstack/react-query";
import { projectBoqService } from "../services/project-boq.service";
import type { IProjectBoq } from "../interfaces/project-boq.interface";
import { AuthorizationContext } from "../managers/authorization-context.manager";

type PurchaseDraftRequest = Pick<IProjectBoq, "id" | "revision" | "projectId"> & {
  authorization: AuthorizationContext;
};

export const useBoardPurchaseDraft = (projectId: string | null) => {
  const fill = useMutation({
    mutationFn: async ({
      projectId: target,
      id,
      revision,
      authorization,
    }: PurchaseDraftRequest) => {
      const draft = await projectBoqService.jennyDraft(target);
      authorization.assertCurrent();
      return { id, revision, draft, authorization };
    },
  });
  const active =
    fill.variables?.projectId === projectId && fill.variables.authorization.isCurrent();
  return {
    draft: active ? fill.data : undefined,
    pending: active && fill.isPending,
    error: active ? fill.error : null,
    reset: fill.reset,
    generate: (bill: Pick<IProjectBoq, "id" | "revision" | "projectId">) => {
      if (bill.projectId === projectId) {
        fill.mutate({
          id: bill.id,
          revision: bill.revision,
          projectId: bill.projectId,
          authorization: new AuthorizationContext(),
        });
      }
    },
  };
};
