import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { catalogueChangeService } from "../../services/catalogue-change.service";

export const useCatalogueChangeLogQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.catalogueChangeLog(),
    queryFn: ({ signal }) => catalogueChangeService.log(signal),
  });
