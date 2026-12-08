export interface IDescriptionSegment {
  text: string;
  added: boolean;
}

/** Share of the catalogue words a description must keep before extra words count as "added" to it. */
const KEPT_SHARE = 0.6;
const PUNCTUATION = /[.,;:()"'״׳–-]/g;
const GENERIC_SKU = /^0+$/;

const wordKey = (word: string) => word.toLowerCase().replace(PUNCTUATION, "");
const isBlank = (part: string) => part.trim() === "";

/**
 * Splits a line's wording into segments and marks the words that are not in the catalogue text
 * (the prototype's `descAdded`). Returns null when nothing was added, when the catalogue text was
 * mostly replaced, or for the generic "000" item whose wording is always the person's own.
 */
export const markAddedWords = (
  catalogueText: string | undefined,
  text: string,
  sku: string,
): IDescriptionSegment[] | null => {
  if (!catalogueText || GENERIC_SKU.test(sku.trim())) return null;

  const catalogueWords = catalogueText.split(/\s+/).filter(word => wordKey(word));
  if (catalogueWords.length === 0) return null;

  const bag = new Map<string, number>();
  for (const word of catalogueWords) bag.set(wordKey(word), (bag.get(wordKey(word)) ?? 0) + 1);

  const parts = text.split(/(\s+)/).filter(part => part !== "");
  let kept = 0;
  let any = false;
  const marks = parts.map(part => {
    if (isBlank(part)) return null;
    const key = wordKey(part);
    if (!key) return false;
    const left = bag.get(key) ?? 0;
    if (left > 0) {
      bag.set(key, left - 1);
      kept += 1;
      return false;
    }
    any = true;
    return true;
  });

  if (!any || kept < catalogueWords.length * KEPT_SHARE) return null;

  const segments: IDescriptionSegment[] = [];
  parts.forEach((part, index) => {
    const mark = marks[index];
    if (mark !== null) {
      segments.push({ text: part, added: mark });
      return;
    }
    const before = segments[segments.length - 1];
    const after = marks.slice(index + 1).find(next => next !== null);
    segments.push({ text: part, added: Boolean(before?.added && after) });
  });

  return segments;
};
