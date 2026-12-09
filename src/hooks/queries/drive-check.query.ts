import { queryClient } from "../../providers/query-client";
import { useQuery, useMutation } from "@tanstack/react-query";
import { driveCheckService } from "../../services/drive-check.service";
import { QUERY_KEYS, QUERY_ROOTS } from "../../constants/query-key.constant";
import type { IDriveLinkChoice } from "../../interfaces/drive-check.interface";

export const useDriveNameCheckQuery = (projectId: string, enabled: boolean) =>
  useQuery({
    enabled,
    retry: false,
    staleTime: 60_000,
    queryKey: QUERY_KEYS.driveNameCheck(projectId),
    queryFn: () => driveCheckService.nameCheck(projectId),
  });

export const useDriveLinkProposalQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    retry: false,
    gcTime: 0,
    queryKey: QUERY_KEYS.DRIVE_LINK_CANDIDATES,
    queryFn: () => driveCheckService.proposal(),
  });

export const useBulkDriveLinkMutation = () =>
  useMutation({
    mutationFn: (links: IDriveLinkChoice[]) => driveCheckService.link(links),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECT_DRIVE] }),
        queryClient.invalidateQueries({ queryKey: [QUERY_ROOTS.PROJECTS] }),
      ]);
    },
  });
