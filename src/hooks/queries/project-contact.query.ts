import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { projectContactService } from "../../services/project-contact.service";

export const useProjectContactsQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectContacts(projectId),
    queryFn: () => projectContactService.list(projectId),
  });
