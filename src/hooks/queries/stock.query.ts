import { useQuery } from "@tanstack/react-query";
import { stockService } from "../../services/stock.service";
import { QUERY_KEYS } from "../../constants/query-key.constant";

export const useStockQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.STOCK, queryFn: () => stockService.list() });
