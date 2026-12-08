import { useQuery } from "@tanstack/react-query";
import { financeService } from "../../services/finance.service";
import { QUERY_KEYS } from "../../constants/query-key.constant";

export const useFinanceQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.FINANCE, queryFn: () => financeService.list() });

export const useFinanceMonthlyQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.FINANCE_MONTHLY,
    queryFn: () => financeService.monthly(),
  });
