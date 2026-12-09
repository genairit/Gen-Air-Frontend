import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isArrayOf, isRecord } from "../utilities/guards/primitive.guard";
import type { IDriveTemplateFolderNode } from "../interfaces/drive-template-folder.interface";

const isNode = (value: unknown): value is IDriveTemplateFolderNode =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  Array.isArray(value.children);

class DriveTemplateFolderService {
  async getTree() {
    const endpoint = API_ENDPOINTS.DRIVE_TEMPLATE_FOLDERS;
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isNode));
  }

  async create(name: string, parentId?: string) {
    await httpClient.post(API_ENDPOINTS.DRIVE_TEMPLATE_FOLDERS, { name, parentId });
  }

  async rename(id: string, name: string) {
    await httpClient.patch(API_ENDPOINTS.driveTemplateFolder(id), { name });
  }

  async remove(id: string) {
    await httpClient.delete(API_ENDPOINTS.driveTemplateFolder(id));
  }
}
export const driveTemplateFolderService = new DriveTemplateFolderService();
