import { QUERY_KEYS } from "../../constants/query-key.constant";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { engineeringReferenceService } from "../../services/engineering-reference.service";

export const useEngineeringReferenceQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.ENGINEERING_REFERENCE,
    queryFn: ({ signal }) => engineeringReferenceService.list(signal),
  });

export const useSaveEngineeringReference = () => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: ({ key, data }: { key: string; data: unknown }) =>
      engineeringReferenceService.save(key, data),
    onSuccess: sets => client.setQueryData(QUERY_KEYS.ENGINEERING_REFERENCE, sets),
  });
};
