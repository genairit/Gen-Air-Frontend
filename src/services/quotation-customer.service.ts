import { API_ENDPOINTS } from "../constants/api.constant";
import { httpClient, ensureResponse } from "./http-client.service";
import { isArrayOf, isRecord, isNullableString } from "../utilities/guards/primitive.guard";

export interface IQuotationCustomerDelivery {
  sentAt: string;
  sentBy: string;
  recipient: string;
  followUpAt: string;
  sourceVersion: number;
  acceptedAt: string | null;
  acceptedBy: string | null;
}

interface IQuotationCustomerRecipient {
  name: string;
  email: string;
  isCustomer: boolean;
}

interface IOutstandingAttempt {
  requestId: string;
  recipient: string;
  sourceVersion: number;
}

const hasRevisionAndRecipient = (value: Record<string, unknown>): boolean =>
  Number.isInteger(value.sourceVersion) && typeof value.recipient === "string";
const isOutstandingAttempt = (value: unknown): value is IOutstandingAttempt =>
  isRecord(value) && hasRevisionAndRecipient(value) && typeof value.requestId === "string";
const isDelivery = (value: unknown): value is IQuotationCustomerDelivery =>
  isRecord(value) &&
  hasRevisionAndRecipient(value) &&
  typeof value.sentAt === "string" &&
  typeof value.sentBy === "string" &&
  typeof value.followUpAt === "string" &&
  isNullableString(value.acceptedAt) &&
  isNullableString(value.acceptedBy);
const isRecipient = (value: unknown): value is IQuotationCustomerRecipient =>
  isRecord(value) &&
  typeof value.name === "string" &&
  typeof value.email === "string" &&
  typeof value.isCustomer === "boolean";
export type CustomerQuotationAction = "record" | "accept";
const paths = {
  record: "customer-deliveries",
  accept: "customer-acceptance",
};

export const quotationCustomerService = {
  async recipients(id: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-deliveries/recipients`;
    const { data } = await httpClient.get<unknown>(url);
    return ensureResponse(url, data, isArrayOf(isRecipient));
  },
  async send(id: string, version: number, recipients: string[], cc: string[] = []) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-deliveries/send`;
    const { data } = await httpClient.post<unknown>(url, {
      version,
      recipients,
      ...(cc.length > 0 ? { cc } : {}),
    });
    return ensureResponse(url, data, isArrayOf(isDelivery));
  },
  async history(id: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-deliveries`;
    const { data } = await httpClient.get<unknown>(url);
    return ensureResponse(url, data, isArrayOf(isDelivery));
  },
  async download(id: string, version: number) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-deliveries/${version}/pdf`;
    const { data, headers } = await httpClient.get<Blob>(url, { responseType: "blob" });
    const disposition = headers["content-disposition"];
    const name =
      typeof disposition === "string" ? /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1] : null;
    if (!name || data.type !== "application/pdf") throw new Error("קובץ PDF לא תקין");
    return { filename: decodeURIComponent(name), pdf: data };
  },
  async attempts(id: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-delivery-attempts`;
    const { data } = await httpClient.get<unknown>(url);
    return ensureResponse(url, data, isArrayOf(isOutstandingAttempt));
  },
  async verifyNondelivery(id: string, version: number, requestId: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/verify-nondelivery`;
    const { data } = await httpClient.post<unknown>(url, { version, requestId });
    return ensureResponse(url, data, isArrayOf(isOutstandingAttempt));
  },
  async reschedule(id: string, version: number, followUpDate: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/customer-follow-up`;
    const { data } = await httpClient.patch<unknown>(url, { version, followUpDate });
    return ensureResponse(url, data, isArrayOf(isDelivery));
  },
  async act(id: string, version: number, action: CustomerQuotationAction, recipient: string) {
    const url = `${API_ENDPOINTS.quotationById(id)}/${paths[action]}`;
    const { data } = await httpClient.post<unknown>(
      url,
      action === "accept" ? { version } : { version, recipient },
    );
    return ensureResponse(url, data, isArrayOf(isDelivery));
  },
};
