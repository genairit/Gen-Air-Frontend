import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../constants/query-key.constant";
import { navCountsService } from "../services/nav-counts.service";

const REFRESH_MS = 60_000;

/** Counts shown next to the sidebar entries; refreshed in the background so they stay current. */
export const useNavCounts = (enabled: boolean) =>
  useQuery({
    enabled,
    staleTime: REFRESH_MS / 2,
    refetchInterval: REFRESH_MS,
    queryKey: QUERY_KEYS.NAV_COUNTS,
    queryFn: () => navCountsService.get(),
  }).data;
