import { useEffect } from "react";
import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import Button from "../../../components/Button/Button";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { QUERY_KEYS } from "../../../constants/query-key.constant";
import { httpClient } from "../../../services/http-client.service";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { QUOTATION_SHARING_KEYS } from "../../../constants/quotation-sharing.constant";
import { buildProjectPath, buildQuotationPath } from "../../../utilities/route.utility";
import { PROJECT_TABS, PROJECT_TAB_PARAM } from "../../../constants/project-workspace.constant";

const STATUS_LABEL = {
  idle: "תוכניות קודמות מוכנות לקריאה",
  queued: "התוכניות בתור לקריאה",
  running: "קורא תוכניות ומחשב הצעת מחיר…",
  ready: "טיוטת הצעת המחיר מוכנה",
  needs_information: "חסר מידע בחומר האדריכל",
  failed: "קריאת התוכניות נכשלה",
  edited: "טיוטת ההצעה כבר נערכה",
} as const;

interface IAnalysisStatus {
  questions: string[];
  quotationId: string;
  state: keyof typeof STATUS_LABEL;
}

export default function ArchitectAnalysisStatus({
  projectId,
  canRetry,
  quotationId,
}: {
  projectId: string;
  canRetry: boolean;
  quotationId?: string;
}) {
  const client = useQueryClient();
  const endpoint = `/quotation/project/${projectId}/architect-analysis`;
  const query = useQuery({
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
    if (!state || state === "idle" || state === "queued" || state === "running") return;
    void client.invalidateQueries({
      queryKey: QUOTATION_SHARING_KEYS.projectQuotations(projectId),
    });
    void client.invalidateQueries({ queryKey: QUERY_KEYS.engineeringFile(projectId) });
  }, [state, client, projectId]);

  if (query.isError) return <InlineError message={getApiErrorMessage(query.error)} />;
  if (!query.data || (quotationId && query.data.quotationId !== quotationId)) return null;
  const allowRetry =
    canRetry && (state === "idle" || state === "failed" || state === "needs_information");

  return (
    <Box component="section" sx={{ display: "grid", gap: 1 }} aria-label="הצעה אוטומטית מהתוכניות">
      <CardHeader
        title="הצעה אוטומטית מהתוכניות"
        action={
          allowRetry && (
            <Button
              text="קריאה מחדש"
              size="compact"
              variant="neutral"
              isLoading={retry.isPending}
              onClick={() => retry.mutate()}
            />
          )
        }
      />
      <Box role="status">{STATUS_LABEL[query.data.state]}</Box>
      {query.data.questions.length > 0 && (
        <Box component="ul" sx={{ margin: 0, overflowWrap: "anywhere" }}>
          {query.data.questions.map((question, index) => (
            <Box key={index} component="li">
              {question}
            </Box>
          ))}
        </Box>
      )}
      {quotationId ? (
        <Link to={`${buildProjectPath(projectId)}?${PROJECT_TAB_PARAM}=${PROJECT_TABS.files.id}`}>
          לקובצי האדריכל בפרויקט
        </Link>
      ) : (
        <Link to={buildQuotationPath(query.data.quotationId)}>פתיחת טיוטת הצעת המחיר</Link>
      )}
      {retry.isError && <InlineError message={getApiErrorMessage(retry.error)} />}
    </Box>
  );
}
