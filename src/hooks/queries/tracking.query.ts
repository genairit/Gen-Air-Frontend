import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { trackingService } from "../../services/tracking.service";

export const useTrackingQuery = (range: { from: string; to: string } = { from: "", to: "" }) =>
  useQuery({
    queryKey: [...QUERY_KEYS.TRACKING, range.from, range.to],
    queryFn: () => trackingService.get(range),
    placeholderData: previous => previous,
  });
