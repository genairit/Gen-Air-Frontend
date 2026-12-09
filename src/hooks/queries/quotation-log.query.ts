import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { quotationLogService } from "../../services/quotation-log.service";

export const useQuotationLogQuery = (id: string, version: number) =>
  useQuery({
    queryKey: [...QUERY_KEYS.quotationLog(id), version],
    queryFn: () => quotationLogService.list(id),
  });
