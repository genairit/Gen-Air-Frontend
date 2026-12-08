import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { projectProgressService } from "../../services/project-progress.service";

export const useProjectProgressQuery = (projectId: string) =>
  useQuery({
    queryKey: QUERY_KEYS.projectProgress(projectId),
    queryFn: () => projectProgressService.get(projectId),
  });
