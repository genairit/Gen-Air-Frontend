import {
  isRecord,
  isNumber,
  isArrayOf,
  hasStringFields,
  isNullableString,
} from "../utilities/guards/primitive.guard";

import type {
  IDriveTwin,
  IDriveLinkRow,
  IDriveNameCheck,
  IDriveLinkChoice,
  IDriveLinkResult,
  IDriveLinkProposal,
  IDriveFolderCandidate,
} from "../interfaces/drive-check.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";

const isString = (value: unknown): value is string => typeof value === "string";

const isTwin = (value: unknown): value is IDriveTwin =>
  isRecord(value) &&
  hasStringFields(value, ["id", "name"]) &&
  isNumber(value.files) &&
  isNullableString(value.url);

const isSimilar = (value: unknown): value is IDriveNameCheck["similar"][number] =>
  isRecord(value) && hasStringFields(value, ["existing", "standard"]);

const isNameCheck = (value: unknown): value is IDriveNameCheck =>
  isRecord(value) &&
  isArrayOf(isString)(value.missing) &&
  isArrayOf(isString)(value.other) &&
  isArrayOf(isSimilar)(value.similar) &&
  isArrayOf(isTwin)(value.twins) &&
  isRecord(value.otherFiles);

const isCandidate = (value: unknown): value is IDriveFolderCandidate =>
  isRecord(value) && hasStringFields(value, ["id", "name"]) && isNumber(value.score);

const isRow = (value: unknown): value is IDriveLinkRow =>
  isRecord(value) &&
  hasStringFields(value, ["projectId", "projectName"]) &&
  isNullableString(value.customerName) &&
  (value.best === null || isCandidate(value.best)) &&
  isArrayOf(isCandidate)(value.candidates);

const isProposal = (value: unknown): value is IDriveLinkProposal =>
  isRecord(value) && isNumber(value.folderCount) && isArrayOf(isRow)(value.rows);

const isResult = (value: unknown): value is IDriveLinkResult =>
  isRecord(value) && isNumber(value.linked) && isArrayOf(isString)(value.failed);

class DriveCheckService {
  async nameCheck(projectId: string) {
    const url = API_ENDPOINTS.projectDriveNameCheck(projectId);
    const response = await httpClient.get<unknown>(url);
    return ensureResponse(url, response.data, isNameCheck);
  }

  async proposal() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.DRIVE_LINK_CANDIDATES);
    return ensureResponse(API_ENDPOINTS.DRIVE_LINK_CANDIDATES, response.data, isProposal);
  }

  async link(links: IDriveLinkChoice[]) {
    const response = await httpClient.post<unknown>(API_ENDPOINTS.DRIVE_LINK_CANDIDATES, { links });
    return ensureResponse(API_ENDPOINTS.DRIVE_LINK_CANDIDATES, response.data, isResult);
  }
}

export const driveCheckService = new DriveCheckService();
