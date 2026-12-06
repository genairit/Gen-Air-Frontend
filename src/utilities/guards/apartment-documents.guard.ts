import type {
  IApiApartmentDocuments,
  IApiApartmentDocumentLink,
  IApiApartmentFolderDocuments,
} from "../../interfaces/api.interface";

import { isRecord } from "./primitive.guard";

const isDocumentLink = (value: unknown): value is IApiApartmentDocumentLink =>
  isRecord(value) && typeof value.url === "string" && typeof value.label === "string";

const isDocumentList = (value: unknown): value is IApiApartmentDocumentLink[] =>
  Array.isArray(value) && value.every(isDocumentLink);

const isDocuments = (value: unknown): value is IApiApartmentDocuments =>
  isRecord(value) &&
  isDocumentList(value.plans) &&
  isDocumentList(value.orders) &&
  isDocumentList(value.quotations);

export const isApartmentFolderDocumentsList = (
  value: unknown,
): value is IApiApartmentFolderDocuments[] =>
  Array.isArray(value) &&
  value.every(
    entry =>
      isRecord(entry) && typeof entry.apartmentId === "string" && isDocuments(entry.documents),
  );
