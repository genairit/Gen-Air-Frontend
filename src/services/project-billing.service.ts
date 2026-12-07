import {
  isApiProjectBill,
  isApiDeveloperOrder,
  isApiProjectBillingRead,
  isApiDeveloperOrdersRead,
} from "../utilities/project-billing.utility";

import type {
  IProjectBillInput,
  IDeveloperOrderInput,
  IBuildingDeveloperDetailsInput,
} from "../interfaces/project-billing.interface";

import { isApiProject } from "../utilities/guards/api.guard";
import { httpClient, ensureResponse } from "./http-client.service";

const ordersEndpoint = (projectId: string) => `/project/${projectId}/developer-orders`;
const billsEndpoint = (projectId: string) => `/project/${projectId}/bills`;

class ProjectBillingService {
  async listOrders(projectId: string) {
    const endpoint = ordersEndpoint(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isApiDeveloperOrdersRead);
  }

  async createOrder(projectId: string, input: IDeveloperOrderInput) {
    const endpoint = ordersEndpoint(projectId);
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isApiDeveloperOrder);
  }

  async updateOrder(projectId: string, orderId: string, input: IDeveloperOrderInput) {
    const endpoint = `${ordersEndpoint(projectId)}/${orderId}`;
    const response = await httpClient.patch<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isApiDeveloperOrder);
  }

  async deleteOrder(projectId: string, orderId: string): Promise<void> {
    await httpClient.delete(`${ordersEndpoint(projectId)}/${orderId}`);
  }

  async updateBuildingDetails(projectId: string, input: IBuildingDeveloperDetailsInput) {
    const endpoint = `/project/${projectId}`;
    const response = await httpClient.patch<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isApiProject);
  }

  async getBilling(projectId: string) {
    const endpoint = billsEndpoint(projectId);
    const response = await httpClient.get<unknown>(endpoint);
    return ensureResponse(endpoint, response.data, isApiProjectBillingRead);
  }

  async createBill(projectId: string, input: IProjectBillInput) {
    const endpoint = billsEndpoint(projectId);
    const response = await httpClient.post<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isApiProjectBill);
  }

  async updateBill(projectId: string, billId: string, input: IProjectBillInput) {
    const endpoint = `${billsEndpoint(projectId)}/${billId}`;
    const response = await httpClient.patch<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isApiProjectBill);
  }

  async deleteBill(projectId: string, billId: string): Promise<void> {
    await httpClient.delete(`${billsEndpoint(projectId)}/${billId}`);
  }
}

export const projectBillingService = new ProjectBillingService();
