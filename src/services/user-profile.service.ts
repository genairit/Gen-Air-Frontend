import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IUserProfile } from "../interfaces/user-profile.interface";
import { isArrayOf, isRecord } from "../utilities/guards/primitive.guard";

const isNullableString = (value: unknown) => value === null || typeof value === "string";

const isProfile = (value: unknown): value is IUserProfile =>
  isRecord(value) &&
  typeof value.userId === "string" &&
  typeof value.isConsultant === "boolean" &&
  typeof value.isPlanApprover === "boolean" &&
  typeof value.isQuoteApprover === "boolean" &&
  isNullableString(value.signatureText) &&
  isNullableString(value.signatureImageUrl);

export const userProfileService = {
  async getAll(): Promise<IUserProfile[]> {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.USER_PROFILE);
    return ensureResponse(API_ENDPOINTS.USER_PROFILE, response.data, isArrayOf(isProfile));
  },

  async save(userId: string, values: Omit<IUserProfile, "userId">): Promise<IUserProfile> {
    const response = await httpClient.put<unknown>(
      `${API_ENDPOINTS.USER_PROFILE}/${userId}`,
      values,
    );
    return ensureResponse(API_ENDPOINTS.USER_PROFILE, response.data, isProfile);
  },
};
