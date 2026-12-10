import type { IEngineeringReferenceSet } from "../interfaces/engineering-reference.interface";

/** The stored value as editable text (two-space JSON); empty when the dataset is missing. */
export const toReferenceText = (
  sets: IEngineeringReferenceSet[] | undefined,
  key: string,
): string => {
  const found = sets?.find(set => set.key === key);
  return found ? JSON.stringify(found.data, null, 2) : "";
};

/** Parses the edited text; the server still checks the shape of each dataset. */
export const parseReferenceText = (text: string): { data: unknown } | { error: true } => {
  try {
    return { data: JSON.parse(text) as unknown };
  } catch {
    return { error: true };
  }
};
