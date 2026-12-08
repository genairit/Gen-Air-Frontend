import { useState } from "react";
import { logger } from "../utilities/logger.utility";
import { backupService } from "../services/backup.service";
import { FileDownloadManager } from "../managers/file-download.manager";

export const BACKUP_COPY = {
  TITLE: "גיבוי לאקסל",
  SUBTITLE:
    "קובץ אחד עם לקוחות, אנשי קשר, פרויקטים, הצעות מחיר ומשימות. פריטים שנמחקו אינם נכללים.",
  BUTTON: "הורדת גיבוי",
  ERROR: "לא ניתן להוריד את הגיבוי. נסו שוב.",
} as const;

export const useBackupDownload = () => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      const { file, filename } = await backupService.exportWorkbook();
      FileDownloadManager.download(file, filename);
    } catch (cause) {
      logger.error("Backup export failed", {
        errorType: cause instanceof Error ? cause.name : "unknown",
      });
      setError(BACKUP_COPY.ERROR);
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, download };
};
