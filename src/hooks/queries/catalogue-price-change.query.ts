import { QUERY_KEYS } from "../../constants/query-key.constant";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IPriceChangeInput } from "../../interfaces/catalogue-price-change.interface";
import { cataloguePriceChangeService } from "../../services/catalogue-price-change.service";

const CATALOGUE_DIRECTORY_KEY = "catalogue-directory";

export const usePriceChangeLogQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.cataloguePriceChanges(),
    queryFn: () => cataloguePriceChangeService.log(),
  });

export const usePriceChangePreviewMutation = () =>
  useMutation({
    mutationFn: (input: IPriceChangeInput) => cataloguePriceChangeService.preview(input),
  });

/** Applying or undoing a change refreshes the log and every cached catalogue list. */
export const usePriceChangeMutations = () => {
  const client = useQueryClient();
  const done = (log: unknown) => {
    client.setQueryData(QUERY_KEYS.cataloguePriceChanges(), log);
    return client.invalidateQueries({ queryKey: [CATALOGUE_DIRECTORY_KEY] });
  };

  return {
    apply: useMutation({
      mutationFn: (input: IPriceChangeInput) => cataloguePriceChangeService.apply(input),
      onSuccess: done,
    }),
    undo: useMutation({
      mutationFn: (id: string) => cataloguePriceChangeService.undo(id),
      onSuccess: done,
    }),
  };
};
