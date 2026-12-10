import type {
  IBoqParams,
  IBoqSettings,
  IBoqEstimate,
  IBoqQuestion,
  IBoqPriceItem,
  IBoqSmokeItem,
  IArchitectFiles,
  IBoqEstimateInput,
  IBoqModelMapEntry,
  IBoqEstimateResult,
  IBoqQuotationResult,
} from "../interfaces/boq-estimate.interface";

import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import type { IBoqEstimateListItem } from "../interfaces/boq-estimate.interface";
import { isRecord, isArrayOf, isNullableString } from "../utilities/guards/primitive.guard";

const isResult = (value: unknown): value is IBoqEstimateResult =>
  isRecord(value) &&
  typeof value.total === "number" &&
  typeof value.typesTotal === "number" &&
  typeof value.smokeTotal === "number" &&
  Array.isArray(value.types) &&
  Array.isArray(value.smoke) &&
  Array.isArray(value.missing);

const isEstimate = (value: unknown): value is IBoqEstimate =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.projectId === "string" &&
  typeof value.name === "string" &&
  typeof value.scope === "string" &&
  isNullableString(value.quotationId) &&
  isRecord(value.data) &&
  isResult(value.result);

const isListItem = (value: unknown): value is IBoqEstimateListItem =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.projectId === "string" &&
  typeof value.step === "number" &&
  typeof value.total === "number" &&
  typeof value.openQuestions === "number" &&
  isNullableString(value.projectName) &&
  isNullableString(value.ownerName);

const isSettings = (value: unknown): value is IBoqSettings =>
  isRecord(value) &&
  Array.isArray(value.prices) &&
  Array.isArray(value.smokeItems) &&
  isRecord(value.params) &&
  Array.isArray(value.modelMap);

class BoqEstimateService {
  async settings() {
    const endpoint = API_ENDPOINTS.boqSettings();
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isSettings);
  }

  async savePrices(items: IBoqPriceItem[]) {
    const endpoint = API_ENDPOINTS.boqPrices();
    const response = await httpClient.put<unknown>(endpoint, { items });
    return ensureResponse(endpoint, response.data, isSettings);
  }

  async saveSmokeItems(items: IBoqSmokeItem[]) {
    const endpoint = API_ENDPOINTS.boqSmokeItems();
    const response = await httpClient.put<unknown>(endpoint, { items });
    return ensureResponse(endpoint, response.data, isSettings);
  }

  async saveParams(params: IBoqParams, modelMap: IBoqModelMapEntry[]) {
    const endpoint = API_ENDPOINTS.boqParams();
    const response = await httpClient.put<unknown>(endpoint, { params, modelMap });
    return ensureResponse(endpoint, response.data, isSettings);
  }

  async preview(input: IBoqEstimateInput) {
    const endpoint = API_ENDPOINTS.boqPreview();
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isResult);
  }

  async rules() {
    const endpoint = API_ENDPOINTS.boqRules();
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, (value): value is IBoqQuestion[] =>
      Array.isArray(value),
    );
  }

  async architectFiles(id: string) {
    const endpoint = API_ENDPOINTS.boqArchitectFiles(id);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(
      endpoint,
      response.data,
      (value): value is IArchitectFiles =>
        isRecord(value) && Array.isArray(value.files) && Array.isArray(value.dwg),
    );
  }

  async listAll() {
    const endpoint = API_ENDPOINTS.boqEstimatesAll();
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isListItem));
  }

  async list(projectId: string) {
    const endpoint = API_ENDPOINTS.projectBoqEstimates(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isArrayOf(isEstimate));
  }

  async create(projectId: string, input: IBoqEstimateInput) {
    const endpoint = API_ENDPOINTS.projectBoqEstimates(projectId);
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isEstimate);
  }

  async update(id: string, input: IBoqEstimateInput) {
    const endpoint = API_ENDPOINTS.boqEstimate(id);
    const response = await httpClient.put<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isEstimate);
  }

  async remove(id: string) {
    await httpClient.delete(API_ENDPOINTS.boqEstimate(id));
  }

  async produceQuotation(id: string): Promise<IBoqQuotationResult> {
    const endpoint = API_ENDPOINTS.boqEstimateQuotation(id);
    const response = await httpClient.post<unknown>(endpoint, {});
    return ensureResponse(
      endpoint,
      response.data,
      (value): value is IBoqQuotationResult =>
        isRecord(value) &&
        typeof value.quotationId === "string" &&
        typeof value.created === "boolean" &&
        (value.drive === "saved" || value.drive === "failed"),
    );
  }

  async export(id: string): Promise<Blob> {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.boqEstimateExport(id), {
      responseType: "blob",
    });
    const blob = response.data;
    if (!(blob instanceof Blob) || blob.size === 0) throw new Error("Invalid BOQ export response");
    return blob;
  }
}
export const boqEstimateService = new BoqEstimateService();
