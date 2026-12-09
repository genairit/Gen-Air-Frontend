import type { FC } from "react";
import { Box } from "@mui/material";
import Card from "../../../components/Card/Card";
import CardHeader from "../../../components/CardHeader/CardHeader";
import { formatRelativeTime } from "../../../utilities/date.utility";
import { QUOTATION_LOG_COPY } from "../../../constants/quotation.constant";
import { useQuotationLogQuery } from "../../../hooks/queries/quotation-log.query";

interface IQuotationLogProps {
  id: string;
  version: number;
}

const actionLabel = (action: string) =>
  (QUOTATION_LOG_COPY.ACTIONS as Record<string, string>)[action] ?? action;

/** The quote's own history: each lifecycle step with who, when, version and the reason given. */
const QuotationLog: FC<IQuotationLogProps> = ({ id, version }) => {
  const query = useQuotationLogQuery(id, version);
  const entries = query.data ?? [];
  if (query.isPending || query.isError) return null;

  return (
    <Card>
      <CardHeader title={QUOTATION_LOG_COPY.TITLE} />
      {entries.length === 0 && <Box component="span">{QUOTATION_LOG_COPY.EMPTY}</Box>}
      <Box
        component="ul"
        sx={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "6px" }}
      >
        {entries.map(entry => (
          <Box component="li" key={entry.id}>
            <Box component="b">{actionLabel(entry.action)}</Box> · {entry.actorName} ·{" "}
            {QUOTATION_LOG_COPY.VERSION} {entry.version} ·{" "}
            <Box component="time" dateTime={entry.occurredAt}>
              {formatRelativeTime(entry.occurredAt)}
            </Box>
            {entry.reason && <Box component="div">{entry.reason}</Box>}
          </Box>
        ))}
      </Box>
    </Card>
  );
};

export default QuotationLog;
