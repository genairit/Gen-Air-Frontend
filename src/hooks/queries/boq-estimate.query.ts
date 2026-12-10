import type {
  IBoqParams,
  IBoqPriceItem,
  IBoqSmokeItem,
  IBoqEstimateInput,
  IBoqModelMapEntry,
} from "../../interfaces/boq-estimate.interface";

import { useEffect, useState } from "react";
import { QUERY_KEYS } from "../../constants/query-key.constant";
import { boqEstimateService } from "../../services/boq-estimate.service";
import { BOQ_PREVIEW_DELAY_MS } from "../../constants/boq-estimate.constant";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";

export const useAllBoqEstimatesQuery = ({ enabled = true }: { enabled?: boolean } = {}) =>
  useQuery({
    enabled,
    queryKey: QUERY_KEYS.boqEstimatesAll(),
    queryFn: () => boqEstimateService.listAll(),
  });

export const useBoqSettingsQuery = () =>
  useQuery({
    queryKey: QUERY_KEYS.boqSettings(),
    queryFn: () => boqEstimateService.settings(),
  });

export const useBoqSettingsMutation = () => {
  const client = useQueryClient();
  const keep = (data: unknown) => client.setQueryData(QUERY_KEYS.boqSettings(), data);

  return {
    prices: useMutation({
      mutationFn: (items: IBoqPriceItem[]) => boqEstimateService.savePrices(items),
      onSuccess: keep,
    }),
    smokeItems: useMutation({
      mutationFn: (items: IBoqSmokeItem[]) => boqEstimateService.saveSmokeItems(items),
      onSuccess: keep,
    }),
    params: useMutation({
      mutationFn: (input: { params: IBoqParams; modelMap: IBoqModelMapEntry[] }) =>
        boqEstimateService.saveParams(input.params, input.modelMap),
      onSuccess: keep,
    }),
  };
};

export const useBoqEstimatesQuery = (projectId: string, enabled = true) =>
  useQuery({
    enabled,
    queryKey: QUERY_KEYS.boqEstimates(projectId),
    queryFn: () => boqEstimateService.list(projectId),
  });

export const useBoqEstimateMutations = (projectId: string) => {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: QUERY_KEYS.boqEstimates(projectId) });

  return {
    create: useMutation({
      mutationFn: (input: IBoqEstimateInput) => boqEstimateService.create(projectId, input),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: IBoqEstimateInput }) =>
        boqEstimateService.update(id, input),
      onSuccess: refresh,
    }),
    produceQuotation: useMutation({
      mutationFn: (id: string) => boqEstimateService.produceQuotation(id),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => boqEstimateService.remove(id),
      onSuccess: refresh,
    }),
  };
};

/** The server prices a draft; the answer follows the typing after a short pause. */
export const useBoqPreviewQuery = (input: IBoqEstimateInput) => {
  const [settled, setSettled] = useState(input);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(input), BOQ_PREVIEW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [input]);

  return useQuery({
    queryKey: ["boq-preview", settled],
    queryFn: () => boqEstimateService.preview(settled),
    placeholderData: keepPreviousData,
  });
};

/** Standing rules from every project: answered questions marked permanent. */
export const useBoqRulesQuery = (enabled = true) =>
  useQuery({
    enabled,
    queryKey: QUERY_KEYS.boqRules(),
    queryFn: () => boqEstimateService.rules(),
  });

/** The architect's material of an estimate (the project's architect folder, sub-folders included). */
export const useBoqArchitectFilesQuery = (id: string) =>
  useQuery({
    queryKey: QUERY_KEYS.boqArchitectFiles(id),
    queryFn: () => boqEstimateService.architectFiles(id),
  });
