import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";

export interface INavCounts {
  tasks: number | null;
  plans: number | null;
  projects: number | null;
  contacts: number | null;
  customers: number | null;
  catalogue: number | null;
  quotations: number | null;
}

const isCount = (value: unknown) => value === null || typeof value === "number";

const isNavCounts = (value: unknown): value is INavCounts =>
  typeof value === "object" &&
  value !== null &&
  ["tasks", "quotations", "projects", "customers", "contacts", "catalogue", "plans"].every(key =>
    isCount((value as Record<string, unknown>)[key]),
  );

class NavCountsService {
  async get() {
    const response = await httpClient.get<unknown>(API_ENDPOINTS.NAV_COUNTS);
    return ensureResponse(API_ENDPOINTS.NAV_COUNTS, response.data, isNavCounts);
  }
}
export const navCountsService = new NavCountsService();
