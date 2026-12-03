import { TASK_STATUS_LABELS } from "../constants/task.constant";
import type { TaskType } from "../constants/task-type.constant";
import type { IEngineeringFile, ICaseTask } from "../interfaces/engineering-file.interface";

const DRAWING_STATUSES: Record<string, string> = {
  review: "ממתינה לבדיקת מנהל",
  returned: "הוחזרה לתיקון",
  ready: "מוכנה לשליחה",
  sent: "ממתינה לאישור הלקוח",
  accepted: "ממתינה לצ׳קליסט סופי",
  complete: "הושלם",
};

export function fileAreaStatus(
  file: IEngineeringFile,
  type: TaskType,
  task: ICaseTask | undefined,
) {
  if (type === "planning" && file.drawing) return DRAWING_STATUSES[file.drawing.status] ?? "בתכנון";
  if (type === "quotation" && file.quotation) {
    if (file.quotation.accepted) return "הזמנה";
    if (file.quotation.sent) return "מחכה לתשובה";
    if (file.quotation.status === "approved") return "מוכנה לשליחה";
    if (file.quotation.status === "review") return "בבדיקה";
    return "טיוטה";
  }
  if (task?.checklist.length && task.checklist.every(item => item.done)) return "הושלם";
  return task ? TASK_STATUS_LABELS[task.status] : "טרם התחיל";
}

export function drawingActionLabel(
  status: string | undefined,
  canSubmit: boolean,
  canApprove: boolean,
) {
  if (!status && canSubmit) return "פתיחת תכנון";
  if (status === "complete") return "צפייה בתוכנית שהושלמה";
  if (status === "review" && canApprove) return "בדיקת תוכנית";
  if (status === "returned" && canSubmit) return "המשך תיקון התוכנית";
  if (status === "ready" && canSubmit) return "פתיחת תוכנית לשליחה";
  if (status === "sent" && canSubmit) return "תיעוד תשובת לקוח";
  if (status === "accepted" && canApprove) return "פתיחת צ׳קליסט סופי";
  return "צפייה בתוכנית";
}

export function quoteActionLabel(
  quote: NonNullable<IEngineeringFile["quotation"]>,
  canEdit: boolean,
  canApprove: boolean,
) {
  if (quote.accepted) return "פתיחת ההזמנה";
  if (quote.status === "review" && canApprove) return "בדיקת הצעה";
  if (!canEdit) return "צפייה בהצעה";
  if (quote.sent) return "תיעוד תשובת לקוח";
  if (quote.status === "approved") return "פתיחת הצעה לשליחה";
  return "המשך עריכת הצעה";
}
