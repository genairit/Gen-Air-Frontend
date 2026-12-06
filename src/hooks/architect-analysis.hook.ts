import { useEffect } from "react";
import { QUERY_KEYS } from "../constants/query-key.constant";
import { httpClient } from "../services/http-client.service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ESTIMATE_QUERY_KEY } from "../constants/engineering-estimate.constant";
import { QUOTATION_SHARING_KEYS } from "../constants/quotation-sharing.constant";
import type { IExpectedCommercialSheet } from "../interfaces/drive-file.interface";

export const ARCHITECT_ANALYSIS_STATUS_LABEL = {
  waiting_for_files: "בחרו תוכניות בג׳ני ולחצו על יצירה כדי להתחיל.",
  idle: "תוכניות קודמות מוכנות לקריאה",
  queued: "התוכניות בתור לקריאה",
  running: "ג׳ני קוראת את התוכניות ומכינה כתב כמויות…",
  ready: "כתב הכמויות מוכן לבדיקה",
  needs_information: "חסר מידע בחומר האדריכל",
  failed: "קריאת התוכניות נכשלה",
  edited: "כתב הכמויות כבר נערך",
} as const;

interface IAnalysisStatus {
  questions: string[];
  quotationId: string | null;
  estimateId?: string | null;
  commercialCosting?: boolean;
  expectedSheets?: IExpectedCommercialSheet[];
  state: keyof typeof ARCHITECT_ANALYSIS_STATUS_LABEL;
  commercialSheets?: { expected: number; received: number };
  commercialLinks?: { name: string; estimateId?: string; quotationId: string | null }[];
}

export const useArchitectAnalysis = (projectId: string, enabled = true) => {
  const client = useQueryClient();
  const endpoint = `/quotation/project/${projectId}/architect-analysis`;
  const query = useQuery({
    enabled,
    queryKey: QUERY_KEYS.architectAnalysis(projectId),
    queryFn: async ({ signal }) => {
      const response = await httpClient.get<IAnalysisStatus | null>(endpoint, { signal });
      return response.data || null;
    },
    refetchInterval: query => {
      const state = query.state.data?.state;
      return state === "queued" || state === "running" ? 4000 : false;
    },
  });
  const retry = useMutation({
    mutationFn: async () => {
      await httpClient.post(`${endpoint}/retry`);
    },
    onSuccess: () => query.refetch(),
  });
  const state = query.data?.state;
  useEffect(() => {
    if (
      !state ||
      state === "idle" ||
      state === "waiting_for_files" ||
      state === "queued" ||
      state === "running"
    )
      return;
    void client.invalidateQueries({
      queryKey: QUOTATION_SHARING_KEYS.projectQuotations(projectId),
    });
    void client.invalidateQueries({ queryKey: QUERY_KEYS.engineeringFile(projectId) });
    void client.invalidateQueries({ queryKey: [ESTIMATE_QUERY_KEY, "list", projectId] });
  }, [state, client, projectId]);

  return { query, retry };
};
