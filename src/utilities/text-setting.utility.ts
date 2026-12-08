import type { ITextSettingField } from "../constants/text-setting.constant";

const MAX_FIELD_LENGTH = 20_000;

/** Stored object values as text per field; anything missing or not a string is empty. */
export const readTextFields = (
  stored: unknown,
  fields: ITextSettingField[],
): Record<string, string> => {
  const source =
    typeof stored === "object" && stored !== null ? (stored as Record<string, unknown>) : {};
  return Object.fromEntries(
    fields.map(field => {
      const value = source[field.id];
      return [field.id, typeof value === "string" ? value : ""];
    }),
  );
};

/** What gets saved: trimmed, capped, and only the known fields. */
export const cleanTextFields = (
  draft: Record<string, string>,
  fields: ITextSettingField[],
): Record<string, string> =>
  Object.fromEntries(
    fields.map(field => [field.id, (draft[field.id] ?? "").trim().slice(0, MAX_FIELD_LENGTH)]),
  );

export const readScalarText = (stored: unknown): string =>
  typeof stored === "string" ? stored : "";

export const cleanScalarText = (text: string): string => text.trim().slice(0, MAX_FIELD_LENGTH);
