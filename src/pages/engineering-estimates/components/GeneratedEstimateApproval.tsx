import { Link } from "react-router-dom";
import { Typography } from "@mui/material";
import EstimateSection from "./EstimateSection";
import Button from "../../../components/Button/Button";
import { isDecimal } from "../../../utilities/guards/quotation.guard";
import { buildQuotationPath } from "../../../utilities/route.utility";
import type { IEngineeringEstimate } from "../../../interfaces/engineering-estimate.interface";

interface IGeneratedEstimateApprovalProps {
  busy: boolean;
  dirty: boolean;
  canApprove: boolean;
  onApprove: () => void;
  canReadQuotation: boolean;
  estimate: IEngineeringEstimate;
}

export default function GeneratedEstimateApproval({
  estimate,
  busy,
  dirty,
  canApprove,
  canReadQuotation,
  onApprove,
}: IGeneratedEstimateApprovalProps) {
  const approved = estimate.status === "approved";
  const incompleteLines =
    !estimate.lines.length ||
    estimate.lines.some(
      line =>
        !line.catalogueItemId ||
        !isDecimal(line.unitPrice) ||
        Number(line.unitPrice) < 0 ||
        !isDecimal(line.quantity) ||
        Number(line.quantity) <= 0,
    );
  const unresolved = estimate.questions.some(question => question.answer === null);
  return (
    <EstimateSection title={approved ? "כתב הכמויות אושר" : "אישור הנדסי לכתב הכמויות"}>
      {approved ? (
        canReadQuotation &&
        estimate.quotationId &&
        !estimate.quotationUnavailable && (
          <Link to={buildQuotationPath(estimate.quotationId)}>פתיחת הצעת המחיר המקושרת</Link>
        )
      ) : (
        <>
          <Typography>לאחר אישור כתב הכמויות תיווצר הצעת מחיר מהגרסה שאושרה.</Typography>
          {incompleteLines && (
            <Typography role="status">
              לפני האישור יש להשלים לכל שורה פריט קטלוג, מחיר וכמות חיובית.
            </Typography>
          )}
          {unresolved && (
            <Typography role="status">
              לפני האישור יש לענות על כל השאלות בלשונית שאלות לבירור.
            </Typography>
          )}
          {dirty && <Typography role="status">יש לשמור את השינויים לפני האישור.</Typography>}
          {canApprove ? (
            <Button
              onClick={onApprove}
              text="אישור כתב הכמויות"
              disabled={busy || dirty || incompleteLines || unresolved}
            />
          ) : (
            <Typography role="status">ממתין לאישור צוות ההנדסה.</Typography>
          )}
        </>
      )}
    </EstimateSection>
  );
}
