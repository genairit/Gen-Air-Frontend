import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { planListService } from "../../services/plan-list.service";

export const usePlanListQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.PLANS_LIST, queryFn: () => planListService.list() });
