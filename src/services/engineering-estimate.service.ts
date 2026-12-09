import {
  receiveEstimatePdf,
  receiveEstimateDocument,
} from "./engineering-estimate-document.service";

import type {
  IEstimatePage,
  TEstimatePatch,
  IEstimateExport,
  IEstimateCreate,
  IEstimateSample,
  IEstimatePreview,
  IEstimateCalculation,
  IEngineeringEstimate,
} from "../interfaces/engineering-estimate.interface";

import {
  isEstimatePage,
  isEstimateExport,
  isEstimatePreview,
  isEstimateQuotation,
  isEngineeringEstimate,
} from "../utilities/guards/engineering-estimate.guard";

import { httpClient, ensureResponse } from "./http-client.service";
import { isArrayOf, isRecord } from "../utilities/guards/primitive.guard";
import { ESTIMATE_ENDPOINT } from "../constants/engineering-estimate.constant";

interface IImportCatalogueItem {
  id: string;
  sku: string;
  description: string;
}

const isImportCatalogueItem = (value: unknown): value is IImportCatalogueItem =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.sku === "string" &&
  typeof value.description === "string";

const detail = (id: string): string => `${ESTIMATE_ENDPOINT}/${encodeURIComponent(id)}`;

export const engineeringEstimateService = {
  preview: async (input: IEstimateCalculation): Promise<IEstimatePreview> => {
    const endpoint = `${ESTIMATE_ENDPOINT}/preview`;
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isEstimatePreview);
  },
  list: async (projectId: string, batchCursor: string | null): Promise<IEstimatePage> => {
    const response = await httpClient.get<unknown>(ESTIMATE_ENDPOINT, {
      params: { projectId, batchCursor },
    });
    return ensureResponse(ESTIMATE_ENDPOINT, response.data, isEstimatePage);
  },
  listAll: async (batchCursor: string | null): Promise<IEstimatePage> => {
    const response = await httpClient.get<unknown>(ESTIMATE_ENDPOINT, { params: { batchCursor } });
    return ensureResponse(ESTIMATE_ENDPOINT, response.data, isEstimatePage);
  },
  get: async (id: string): Promise<IEngineeringEstimate> => {
    const endpoint = detail(id);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isEngineeringEstimate);
  },
  create: async (input: IEstimateCreate): Promise<IEngineeringEstimate> => {
    const response = await httpClient.post<unknown>(ESTIMATE_ENDPOINT, input);
    return ensureResponse(ESTIMATE_ENDPOINT, response.data, isEngineeringEstimate);
  },
  importBill: async (
    projectId: string,
    requestId: string,
    file: File,
  ): Promise<IEngineeringEstimate> => {
    const data = new FormData();
    data.set("file", file);
    const endpoint = `${ESTIMATE_ENDPOINT}/import/${encodeURIComponent(projectId)}/${requestId}`;
    const response = await httpClient.post<unknown>(endpoint, data, { timeout: 150_000 });
    return ensureResponse(endpoint, response.data, isEngineeringEstimate);
  },
  importCatalogue: async (search: string, signal: AbortSignal): Promise<IImportCatalogueItem[]> => {
    const endpoint = `${ESTIMATE_ENDPOINT}/import-catalogue`;
    const response = await httpClient.get<unknown>(endpoint, { params: { search }, signal });
    return ensureResponse(endpoint, response.data, isArrayOf(isImportCatalogueItem));
  },
  reviewImportedRow: async (
    id: string,
    rowId: string,
    input: { version: number; catalogueItemId: string; quantity: string },
  ): Promise<void> => {
    await httpClient.patch(`${detail(id)}/imported-rows/${encodeURIComponent(rowId)}`, input);
  },
  patch: async (id: string, input: TEstimatePatch): Promise<void> => {
    await httpClient.patch(detail(id), input);
  },
  advance: async (id: string, version: number, nextStep: number): Promise<void> => {
    await httpClient.post(`${detail(id)}/preparation`, { version, nextStep });
  },
  upload: async (id: string, version: number, file: File, marked: boolean): Promise<number> => {
    const data = new FormData();
    data.set("file", file);
    data.set("version", String(version));
    data.set("marked", String(marked));
    const endpoint = `${detail(id)}/plans`;
    const response = await httpClient.post<unknown>(endpoint, data);
    return ensureResponse(endpoint, response.data, isEngineeringEstimate).version;
  },
  attach: async (id: string, version: number, fileId: string): Promise<void> => {
    await httpClient.post(`${detail(id)}/plans/link`, { version, fileId });
  },
  plan: (id: string, planId: string): Promise<Blob> =>
    receiveEstimateDocument(
      httpClient.get<Blob>(`${detail(id)}/plans/${encodeURIComponent(planId)}`, {
        responseType: "blob",
      }),
    ),
  sketch: (id: string, version: number, samples: IEstimateSample[]): Promise<Blob> =>
    receiveEstimatePdf(
      httpClient.post<Blob>(`${detail(id)}/sketch`, { version, samples }, { responseType: "blob" }),
    ),
  downloadSketch: (id: string): Promise<Blob> =>
    receiveEstimatePdf(httpClient.get<Blob>(`${detail(id)}/sketch`, { responseType: "blob" })),
  exportToDrive: async (id: string, version: number): Promise<IEstimateExport> => {
    const endpoint = `${detail(id)}/export`;
    const response = await httpClient.post<unknown>(endpoint, { version });
    return ensureResponse(endpoint, response.data, isEstimateExport);
  },
  approve: async (id: string, version: number): Promise<IEngineeringEstimate> => {
    const endpoint = `${detail(id)}/approve`;
    const response = await httpClient.post<unknown>(endpoint, { version });
    return ensureResponse(endpoint, response.data, isEngineeringEstimate);
  },
  proposal: (id: string): Promise<Blob> =>
    receiveEstimatePdf(httpClient.get<Blob>(`${detail(id)}/proposal`, { responseType: "blob" })),
  quotation: async (id: string, version: number, customerId: string | null): Promise<string> => {
    const endpoint = `${detail(id)}/quotation`;
    const response = await httpClient.post<unknown>(endpoint, {
      version,
      ...(customerId ? { customerId } : {}),
    });
    return ensureResponse(endpoint, response.data, isEstimateQuotation).quotationId;
  },
};
