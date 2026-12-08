import { useQuery } from "@tanstack/react-query";
import { useSessionUser } from "../../store/session.store";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { PERMISSIONS } from "../../constants/permission.constant";
import { followUpService } from "../../services/follow-up.service";
import { hasPermission } from "../../utilities/permission.utility";

export const useFollowUpsQuery = () => {
  const allowed = hasPermission(useSessionUser(), PERMISSIONS.QUOTATIONS_READ);

  return useQuery({
    enabled: allowed,
    queryKey: QUERY_KEYS.FOLLOW_UPS,
    queryFn: () => followUpService.mine(),
  });
};
