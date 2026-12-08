import { useState } from "react";
import { logger } from "../utilities/logger.utility";
import { quotationService } from "../services/quotation.service";
import { FileDownloadManager } from "../managers/file-download.manager";

export const QUOTATION_SHEET_COPY = {
  EXCEL: "ייצוא Excel",
  EXCEL_BUSY: "מכין Excel...",
  FINANCE: "העתקה לתוכנת הכספים",
  COPIED: "הועתק. אפשר להדביק באקסל של תוכנת הכספים",
  ERROR: "לא ניתן לייצא את הצעת המחיר. נסו שוב.",
} as const;

interface IQuotationSheetState {
  busy: boolean;
  error: string | null;
  notice: string | null;
  downloadExcel: () => Promise<void>;
  copyForFinance: () => Promise<void>;
}

/** Excel download and tab-separated clipboard copy of a quotation (the prototype's "העתקה לכספים"). */
export const useQuotationSheet = (quotationId: string): IQuotationSheetState => {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await work();
    } catch (cause) {
      logger.error("Quotation sheet export failed", {
        errorType: cause instanceof Error ? cause.name : "unknown",
      });
      setError(QUOTATION_SHEET_COPY.ERROR);
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    notice,
    error,
    downloadExcel: () =>
      run(async () => {
        const { file, filename } = await quotationService.exportSheet(quotationId, "xlsx");
        FileDownloadManager.download(file, filename);
      }),
    copyForFinance: () =>
      run(async () => {
        const { file } = await quotationService.exportSheet(quotationId, "tsv");
        await navigator.clipboard.writeText(await file.text());
        setNotice(QUOTATION_SHEET_COPY.COPIED);
      }),
  };
};
