import { API_ENDPOINTS } from "../constants/api.constant";
import { isArrayOf } from "../utilities/guards/primitive.guard";
import { httpClient, ensureResponse } from "./http-client.service";

export interface IApiAppSetting {
  key: string;
  value: unknown;
}

const isApiAppSetting = (value: unknown): value is IApiAppSetting =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { key?: unknown }).key === "string";

const isAppSettingList = isArrayOf(isApiAppSetting);

class AppSettingService {
  async getAll() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.APP_SETTINGS);
    return ensureResponse(API_ENDPOINTS.APP_SETTINGS, response.data, isAppSettingList);
  }

  async save(key: string, value: unknown) {
    await httpClient.put(API_ENDPOINTS.appSetting(key), { value });
  }
}
export const appSettingService = new AppSettingService();
