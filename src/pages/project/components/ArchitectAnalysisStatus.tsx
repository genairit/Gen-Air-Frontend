import {
  useArchitectAnalysis,
  ARCHITECT_ANALYSIS_STATUS_LABEL,
} from "../../../hooks/architect-analysis.hook";

import { Box } from "@mui/material";
import { Link } from "react-router-dom";
import Button from "../../../components/Button/Button";
import CardHeader from "../../../components/CardHeader/CardHeader";
import InlineError from "../../../components/InlineError/InlineError";
import { getApiErrorMessage } from "../../../utilities/api-error.utility";
import { buildProjectPath, buildQuotationPath } from "../../../utilities/route.utility";
import { PROJECT_TABS, PROJECT_TAB_PARAM } from "../../../constants/project-workspace.constant";

export default function ArchitectAnalysisStatus(
  props: Omit<IArchitectAnalysisContentProps, "analysis">,
) {
  const analysis = useArchitectAnalysis(props.projectId);
  return <ArchitectAnalysisContent {...props} analysis={analysis} />;
}

interface IArchitectAnalysisContentProps {
  projectId: string;
  canRetry: boolean;
  quotationId?: string;
  analysis: ReturnType<typeof useArchitectAnalysis>;
}

export function ArchitectAnalysisContent({
  projectId,
  canRetry,
  quotationId,
  analysis,
}: IArchitectAnalysisContentProps) {
  const { query, retry } = analysis;
  const state = query.data?.state;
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
      <Box role="status">{ARCHITECT_ANALYSIS_STATUS_LABEL[query.data.state]}</Box>
      {query.data.commercialSheets && (
        <Box component="p" sx={{ m: 0 }}>
          התקבלו {query.data.commercialSheets.received} מתוך {query.data.commercialSheets.expected}{" "}
          גיליונות צפויים
        </Box>
      )}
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
          לקובצי האדריכל בתיק
        </Link>
      ) : (query.data.commercialLinks?.length ?? 0) > 1 ? (
        query.data.commercialLinks?.map(link => (
          <Link key={link.quotationId} to={buildQuotationPath(link.quotationId)}>
            פתיחת טיוטת הצעת המחיר · {link.name}
          </Link>
        ))
      ) : (
        query.data.quotationId && (
          <Link to={buildQuotationPath(query.data.quotationId)}>פתיחת טיוטת הצעת המחיר</Link>
        )
      )}
      {retry.isError && <InlineError message={getApiErrorMessage(retry.error)} />}
    </Box>
  );
}
