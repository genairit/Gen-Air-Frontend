import { useQuery } from "@tanstack/react-query";
import { trackingService } from "../../services/tracking.service";
import { QUERY_KEYS } from "../../constants/query-key.constant";

export const useTrackingQuery = () =>
  useQuery({ queryKey: QUERY_KEYS.TRACKING, queryFn: () => trackingService.get() });
