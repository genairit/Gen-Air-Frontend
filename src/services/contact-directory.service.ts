import type {
  ICustomerContact,
  IDirectoryContact,
  ICustomerContactInput,
} from "../interfaces/customer-contact.interface";

import { isCursorPageOf } from "../utilities/guards/api.guard";
import { httpClient, ensureResponse } from "./http-client.service";
import { isRecord, isNullableString } from "../utilities/guards/primitive.guard";
import type { IDirectoryReference } from "../interfaces/customer-contact.interface";
import { isCustomerContact, isCustomerContactList } from "../utilities/customer-contact.utility";

const isReference = (row: unknown): row is IDirectoryReference =>
  isRecord(row) && typeof row.id === "string" && typeof row.name === "string";
const isDirectoryRow = (row: unknown): row is IDirectoryContact =>
  isRecord(row) &&
  isCustomerContact(row) &&
  (row.customer === null || isReference(row.customer)) &&
  Array.isArray(row.projects) &&
  row.projects.every(p => isRecord(p) && isReference(p) && isNullableString(p.parentProjectId));

const DIRECTORY_ENDPOINT = "/contact-directory";

class ContactDirectoryService {
  async page(search: string, cursor: string | null, signal?: AbortSignal) {
    const endpoint = DIRECTORY_ENDPOINT + "/page";
    const { data } = await httpClient.get<unknown>(endpoint, {
      params: { search, cursor },
      signal,
    });
    return ensureResponse(endpoint, data, isCursorPageOf(isDirectoryRow));
  }

  async search(search: string, signal?: AbortSignal): Promise<ICustomerContact[]> {
    const response = await httpClient.get<unknown>(DIRECTORY_ENDPOINT, {
      signal,
      params: { search },
    });
    return ensureResponse(DIRECTORY_ENDPOINT, response.data, isCustomerContactList);
  }

  async create(input: ICustomerContactInput) {
    const response = await httpClient.post<unknown>(DIRECTORY_ENDPOINT, input);
    return ensureResponse(DIRECTORY_ENDPOINT, response.data, isCustomerContact);
  }

  async merge(dropId: string, keepId: string): Promise<void> {
    await httpClient.post(`${DIRECTORY_ENDPOINT}/${dropId}/merge`, { keepId });
  }

  async archive(id: string): Promise<void> {
    await httpClient.delete(DIRECTORY_ENDPOINT + "/" + id);
  }

  async update(id: string, input: ICustomerContactInput) {
    const endpoint = `${DIRECTORY_ENDPOINT}/${id}`;
    const response = await httpClient.patch<unknown>(endpoint, input);
    return ensureResponse(endpoint, response.data, isCustomerContact);
  }
}

export const contactDirectoryService = new ContactDirectoryService();
