import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { buildQuotationPath } from "../../../utilities/route.utility";
import { useTaskQuotations } from "../../../hooks/task-quotation.hook";
import LoadingState from "../../../components/LoadingState/LoadingState";

interface IQueueQuotationTargetProps {
  taskId: string;
  children: ReactNode;
  queueState: { taskQueueReturnTo: string };
}

const QueueQuotationTarget = ({ taskId, children, queueState }: IQueueQuotationTargetProps) => {
  const { query } = useTaskQuotations(taskId);
  if (query.isPending) return <LoadingState label="טוען הצעה" />;
  const context = query.data;
  const target =
    context?.primaryQuotationId ??
    (context?.quotations.length === 1 ? context.quotations[0].id : null);
  if (target) return <Navigate replace state={queueState} to={buildQuotationPath(target)} />;
  return children;
};
export default QueueQuotationTarget;
