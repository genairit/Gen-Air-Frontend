import {
  GLOBAL_SEARCH_MIN_CHARS,
  GLOBAL_SEARCH_PER_GROUP,
  type TGlobalSearchGroup,
  GLOBAL_SEARCH_MAX_RESULTS,
  GLOBAL_SEARCH_GROUP_ORDER,
} from "../constants/global-search.constant";

export interface IGlobalSearchResult {
  id: string;
  to: string;
  title: string;
  subtitle: string;
  group: TGlobalSearchGroup;
}

export interface IGlobalSearchSection {
  group: TGlobalSearchGroup;
  results: IGlobalSearchResult[];
}

export const normalizeSearchQuery = (value: string): string => value.trim().replace(/\s+/g, " ");

export const isSearchable = (value: string): boolean =>
  normalizeSearchQuery(value).length >= GLOBAL_SEARCH_MIN_CHARS;

export const joinSubtitle = (parts: (string | null | undefined)[]): string =>
  parts
    .map(part => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" · ");

/** Groups results in display order, caps each group, and caps the grand total. */
export const buildSearchSections = (results: IGlobalSearchResult[]): IGlobalSearchSection[] => {
  let remaining = GLOBAL_SEARCH_MAX_RESULTS;
  const sections: IGlobalSearchSection[] = [];

  for (const group of GLOBAL_SEARCH_GROUP_ORDER) {
    if (remaining <= 0) break;
    const seen = new Set<string>();
    const unique = results.filter(result => {
      if (result.group !== group || seen.has(result.id)) return false;
      seen.add(result.id);
      return true;
    });
    const taken = unique.slice(0, Math.min(GLOBAL_SEARCH_PER_GROUP, remaining));
    if (!taken.length) continue;
    remaining -= taken.length;
    sections.push({ group, results: taken });
  }

  return sections;
};

export const flattenSections = (sections: IGlobalSearchSection[]): IGlobalSearchResult[] =>
  sections.flatMap(section => section.results);

/** Wraps an active index into [0, length); -1 when there is nothing to select. */
export const moveActiveIndex = (current: number, step: 1 | -1, length: number): number => {
  if (length <= 0) return -1;
  return (current + step + length) % length;
};
