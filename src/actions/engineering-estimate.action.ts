import { queryClient } from "../providers/query-client";
import { QUERY_KEYS } from "../constants/query-key.constant";
import { QUOTATION_DETAIL_KEY } from "../constants/quotation.constant";
import { QUOTATION_SHARING_KEYS } from "../constants/quotation-sharing.constant";
import { AuthorizationContext } from "../managers/authorization-context.manager";
import { engineeringEstimateService } from "../services/engineering-estimate.service";

export const approveEngineeringEstimateAction = async (id: string, version: number) => {
  const context = new AuthorizationContext();
  const { projectId, quotationId } = await engineeringEstimateService.approve(id, version);
  context.assertCurrent();
  if (!projectId || !quotationId) return;
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: QUOTATION_DETAIL_KEY(quotationId) }),
    queryClient.invalidateQueries({
      queryKey: QUOTATION_SHARING_KEYS.projectQuotations(projectId),
    }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.engineeringFile(projectId) }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.architectAnalysis(projectId) }),
  ]);
  context.assertCurrent();
};
