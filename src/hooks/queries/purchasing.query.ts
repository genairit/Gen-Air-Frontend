import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { purchasingService } from "../../services/purchasing.service";

export const usePurchasingFoldersQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.PURCHASING_FOLDERS,
    queryFn: () => purchasingService.list(),
  });
