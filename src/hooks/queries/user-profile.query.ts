import { useQuery } from "@tanstack/react-query";
import { QUERY_ROOTS } from "../../constants/query-key.constant";
import { userProfileService } from "../../services/user-profile.service";

export const useUserProfilesQuery = (enabled = true) =>
  useQuery({
    enabled,
    queryKey: [QUERY_ROOTS.USER_PROFILES],
    queryFn: () => userProfileService.getAll(),
  });

export const useFlaggedPeopleQuery = () =>
  useQuery({
    queryKey: [QUERY_ROOTS.USER_PROFILES, "flagged"],
    queryFn: () => userProfileService.getFlagged(),
    staleTime: 60_000,
  });
