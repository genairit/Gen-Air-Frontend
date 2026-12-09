import { httpClient } from "./http-client.service";
import { API_ENDPOINTS } from "../constants/api.constant";

class BackupService {
  async exportWorkbook(): Promise<{ file: Blob; filename: string }> {
    const response = await httpClient.get<Blob>(API_ENDPOINTS.BACKUP_EXPORT, {
      responseType: "blob",
    });
    const disposition = response.headers["content-disposition"];
    const encoded =
      typeof disposition === "string" ? /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1] : null;
    if (!(response.data instanceof Blob) || !encoded) {
      throw new Error("קובץ הגיבוי אינו תקין");
    }
    return { file: response.data, filename: decodeURIComponent(encoded) };
  }
}
export const backupService = new BackupService();
