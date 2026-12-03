import type {
  IQuotation,
  IQuotationCancellation,
  TQuotationConfirmation,
  IQuotationConfirmationView,
} from "../interfaces/quotation.interface";

import { theme } from "../constants/theme.constants";
import { DATE_FORMAT } from "../constants/date.constants";
import { formatDate, normalizeDate } from "./date.utility";
import type { ITimelineEntry } from "../interfaces/project.interface";
import { QUOTATION_CONFIRMATION } from "../constants/quotation.constant";

export const quotationCancellationView = (
  _quotation: IQuotation,
  action: TQuotationConfirmation,
): IQuotationConfirmationView => {
  const noun = "הצעה";

  const definiteNoun = "ההצעה";

  const views: Record<TQuotationConfirmation, IQuotationConfirmationView> = {
    [QUOTATION_CONFIRMATION.RETURN]: {
      title: "החזרה לעריכה",
      actionLabel: "החזר לעריכה",
      description: `המסמך יחזור לטיוטה ויידרש אישור מחדש. היסטוריית המסמך תישמר. קובץ המחזור יועבר לארכיון ב-Drive.`,
    },
    [QUOTATION_CONFIRMATION.CANCEL]: {
      title: `ביטול ${noun}`,
      description: `${definiteNoun} תבוטל אך תישמר במערכת. קובץ המחזור יועבר לארכיון ב-Drive. שחזור לסטטוס הקודם זמין למנהל מערכת מורשה.`,
      actionLabel: `בטל ${noun}`,
    },
    [QUOTATION_CONFIRMATION.RESTORE]: {
      title: `שחזור ${noun}`,
      description: `${definiteNoun} תשוחזר לסטטוס שבו הייתה מיד לפני הביטול.`,
      actionLabel: `שחזר ${noun}`,
    },
  };
  return views[action];
};

export const quotationCancellationTimeline = (
  history: IQuotationCancellation[],
): ITimelineEntry[] =>
  history
    .flatMap((record, index) => {
      const cancellation: ITimelineEntry = {
        id: `${index}-cancelled`,
        label: "ביטול הצעה",
        date: formatDate(normalizeDate(record.cancelledAt), DATE_FORMAT.FULL_DATE),
        author: `${record.cancelledByName} · סיבה: ${record.reason}`,
        dotColor: theme.palette.danger,
      };
      if (record.restoredAt === null || record.restoredById === null) {
        return [cancellation];
      }

      const restoration: ITimelineEntry = {
        id: `${index}-restored`,
        label: "שחזור הצעה",
        date: formatDate(normalizeDate(record.restoredAt), DATE_FORMAT.FULL_DATE),
        author: record.restoredByName ?? record.restoredById,
        dotColor: theme.palette.statusBlue,
      };
      return [cancellation, restoration];
    })
    .reverse();
