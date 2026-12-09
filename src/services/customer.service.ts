import {
  isApiCustomer,
  isCursorPageOf,
  isCustomerSyncStatusCounts,
} from "../utilities/guards/api.guard";

import type {
  ICustomerDuplicate,
  ICustomerCreateRequest,
  ICustomerDuplicateQuery,
} from "../interfaces/customer.interface";

import type { IApiCustomer } from "../interfaces/api.interface";
import { httpClient, ensureResponse } from "./http-client.service";
import { API_ENDPOINTS, API_PAGE_SIZE } from "../constants/api.constant";
import type { ICustomerQuery } from "../interfaces/api-request.interface";
import type { TCustomerUpdateRequest } from "../interfaces/customer.interface";
import { isLinkableProjectList } from "../utilities/customer-project-link.utility";
import type { IPaymentConfiguration } from "../interfaces/payment-configuration.interface";
import type { ICustomerProjectLinkInput } from "../interfaces/customer-project-link.interface";

export interface ICustomerMergeResult {
  tasks: number;
  projects: number;
  contacts: number;
  quotations: number;
}

const isMergeResult = (value: unknown): value is ICustomerMergeResult =>
  typeof value === "object" &&
  value !== null &&
  ["projects", "quotations", "tasks", "contacts"].every(
    key => typeof (value as Record<string, unknown>)[key] === "number",
  );

const isDuplicate = (value: unknown): value is ICustomerDuplicate =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as Record<string, unknown>).id === "string" &&
  typeof (value as Record<string, unknown>).name === "string" &&
  Array.isArray((value as Record<string, unknown>).reasons);

const isDuplicateList = (value: unknown): value is ICustomerDuplicate[] =>
  Array.isArray(value) && value.every(isDuplicate);

class CustomerService {
  async findDuplicates(query: ICustomerDuplicateQuery): Promise<ICustomerDuplicate[]> {
    const endpoint = API_ENDPOINTS.CUSTOMER_DUPLICATES;
    const response = await httpClient.get<unknown>(endpoint, { params: query });
    return ensureResponse(endpoint, response.data, isDuplicateList);
  }

  async merge(customerId: string, duplicateId: string): Promise<ICustomerMergeResult> {
    const endpoint = API_ENDPOINTS.customerMerge(customerId);
    const response = await httpClient.post<unknown>(endpoint, { duplicateId });
    return ensureResponse(endpoint, response.data, isMergeResult);
  }

  async update(customerId: string, details: TCustomerUpdateRequest): Promise<IApiCustomer> {
    const endpoint = API_ENDPOINTS.customerById(customerId);
    const response = await httpClient.patch<unknown>(endpoint, details);
    return ensureResponse(endpoint, response.data, isApiCustomer);
  }

  async getLinkableProjects(customerId: string, search: string) {
    const endpoint = API_ENDPOINTS.customerLinkableProjects(customerId);
    const response = await httpClient.get<unknown>(endpoint, { params: { search } });
    return ensureResponse(endpoint, response.data, isLinkableProjectList);
  }

  async linkProjects(customerId: string, projects: ICustomerProjectLinkInput[]): Promise<void> {
    await httpClient.post(API_ENDPOINTS.customerProjects(customerId), { projects });
  }

  async updatePaymentDefault(
    customerId: string,
    configuration: IPaymentConfiguration,
  ): Promise<IApiCustomer> {
    return this.update(customerId, configuration);
  }

  async create(payload: ICustomerCreateRequest) {
    const response = await httpClient.post<unknown>(API_ENDPOINTS.CUSTOMERS, payload);
    return ensureResponse(API_ENDPOINTS.CUSTOMERS, response.data, isApiCustomer);
  }

  async getByFilter({ search, prioritySyncStatus, clientKind }: ICustomerQuery) {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMERS, {
      params: {
        search: search.trim() || null,
        prioritySyncStatus,
        clientKind: clientKind ?? undefined,
        batchSize: API_PAGE_SIZE,
      },
    });

    return ensureResponse(API_ENDPOINTS.CUSTOMERS, response.data, isCursorPageOf(isApiCustomer))
      .items;
  }

  async getSyncStatusCounts() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMER_SYNC_STATUS_COUNTS);

    return ensureResponse(
      API_ENDPOINTS.CUSTOMER_SYNC_STATUS_COUNTS,
      response.data,
      isCustomerSyncStatusCounts,
    );
  }

  async getById(customerId: string) {
    const endpoint = API_ENDPOINTS.customerById(customerId);
    const response = await httpClient.get<unknown>(endpoint);

    return ensureResponse(endpoint, response.data, isApiCustomer);
  }
}

export const customerService = new CustomerService();
