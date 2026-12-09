import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isArrayOf, isRecord } from "../utilities/guards/primitive.guard";
import type { IUserProfile, IFlaggedPerson } from "../interfaces/user-profile.interface";

const isNullableString = (value: unknown) => value === null || typeof value === "string";

const isProfile = (value: unknown): value is IUserProfile =>
  isRecord(value) &&
  typeof value.userId === "string" &&
  typeof value.isConsultant === "boolean" &&
  typeof value.isPlanApprover === "boolean" &&
  typeof value.isQuoteApprover === "boolean" &&
  isNullableString(value.signatureText) &&
  isNullableString(value.signatureImageUrl);

const isFlagged = (value: unknown): value is IFlaggedPerson =>
  isRecord(value) &&
  typeof value.userId === "string" &&
  typeof value.name === "string" &&
  typeof value.isConsultant === "boolean" &&
  typeof value.isPlanApprover === "boolean" &&
  typeof value.isQuoteApprover === "boolean";

export const userProfileService = {
  async getFlagged(): Promise<IFlaggedPerson[]> {
    const url = `${API_ENDPOINTS.USER_PROFILE}/flagged`;
    const response = await httpClient.get<unknown>(url);
    return ensureResponse(url, response.data, isArrayOf(isFlagged));
  },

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
