import type { FC } from "react";
import { Box } from "@mui/material";
import { usePageStyles } from "../../../page.style";
import Card from "../../../../components/Card/Card";
import DetailTile from "../../../../components/DetailTile/DetailTile";
import CardHeader from "../../../../components/CardHeader/CardHeader";
import { formatMoney } from "../../../../utilities/project-billing.utility";
import { EXECUTION_DUE_COPY } from "../../../../constants/project-billing.constant";
import { useProjectBillingQuery } from "../../../../hooks/queries/project-billing.query";
import { useProjectExecutionDueQuery } from "../../../../hooks/queries/project-execution.query";

interface IExecutionDueCardProps {
  projectId: string;
}

/** KPIs of the cumulative bill: what is due by the work done, what was already billed, and what is left for the next bill. */
const ExecutionDueCard: FC<IExecutionDueCardProps> = ({ projectId }) => {
  const styles = usePageStyles();
  const dueQuery = useProjectExecutionDueQuery(projectId);
  const billing = useProjectBillingQuery(projectId);
  const due = dueQuery.data;

  if (!due || due.total <= 0) return null;
  const billed = billing.data?.summary.submitted ?? 0;

  return (
    <Card gap="16px">
      <CardHeader title={EXECUTION_DUE_COPY.TITLE} subtitle={EXECUTION_DUE_COPY.HINT} />
      <Box sx={styles.grid({ minColumnWidth: 150, gap: "12px" })}>
        <DetailTile isLtr value={formatMoney(due.total)} label={EXECUTION_DUE_COPY.TOTAL} />
        {due.stages.map(stage => (
          <DetailTile
            isLtr
            key={stage.name}
            value={formatMoney(stage.due)}
            label={`${stage.name} ${stage.pct}%`}
          />
        ))}
        <DetailTile isLtr value={formatMoney(due.due)} label={EXECUTION_DUE_COPY.DUE} />
        <DetailTile isLtr value={formatMoney(billed)} label={EXECUTION_DUE_COPY.BILLED} />
        <DetailTile
          isLtr
          label={EXECUTION_DUE_COPY.NEXT}
          value={formatMoney(due.due - billed)}
          note={
            due.withoutPrice > 0 ? EXECUTION_DUE_COPY.WITHOUT_PRICE(due.withoutPrice) : undefined
          }
        />
      </Box>
    </Card>
  );
};

export default ExecutionDueCard;
