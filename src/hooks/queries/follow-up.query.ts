import { useSessionUser } from "../../store/session.store";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { PERMISSIONS } from "../../constants/permission.constant";
import { followUpService } from "../../services/follow-up.service";
import { hasPermission } from "../../utilities/permission.utility";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { quotationCustomerService } from "../../services/quotation-customer.service";

export const useFollowUpsQuery = () => {
  const allowed = hasPermission(useSessionUser(), PERMISSIONS.QUOTATIONS_READ);

  return useQuery({
    enabled: allowed,
    queryKey: QUERY_KEYS.FOLLOW_UPS,
    queryFn: () => followUpService.mine(),
  });
};

/** "Leave as a draft": push the stale-draft notice out by 3 days. */
export const useKeepDraftMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (quotationId: string) => followUpService.remindLater(quotationId),
    onSettled: () => client.invalidateQueries({ queryKey: QUERY_KEYS.FOLLOW_UPS }),
  });
};

/** "Continue later" on a plan: push its notice out by 3 days. */
export const usePostponePlanMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: (planId: string) => followUpService.remindPlanLater(planId),
    onSettled: () => client.invalidateQueries({ queryKey: QUERY_KEYS.FOLLOW_UPS }),
  });
};

/** "Still waiting": pushes the customer follow-up of a sent quote out again. */
export const useSnoozeFollowUpMutation = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ id, version, date }: { id: string; version: number; date: string }) =>
      quotationCustomerService.reschedule(id, version, date),
    onSettled: () => client.invalidateQueries({ queryKey: QUERY_KEYS.FOLLOW_UPS }),
  });
};
