import {
  APP_SETTING_LIST_LIMITS,
  APP_SETTING_LIST_DEFAULTS,
  type AppSettingListKeyType,
  APP_SETTING_LIST_KEY_VALUES,
} from "../constants/app-setting.constant";

export const isAppSettingListKey = (value: unknown): value is AppSettingListKeyType =>
  typeof value === "string" && (APP_SETTING_LIST_KEY_VALUES as string[]).includes(value);

/** One item per line; trims, drops empties and duplicates, caps item length and count. */
export const parseListText = (text: string): string[] => {
  const seen = new Set<string>();
  const items: string[] = [];

  for (const line of text.split(/\r?\n/)) {
    const item = line.trim().slice(0, APP_SETTING_LIST_LIMITS.MAX_ITEM_LENGTH);
    if (!item || seen.has(item)) continue;
    seen.add(item);
    items.push(item);
    if (items.length >= APP_SETTING_LIST_LIMITS.MAX_ITEMS) break;
  }

  return items;
};

export const formatListText = (items: string[]): string => items.join("\n");

const isStringList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.length > 0 && value.every(item => typeof item === "string");

/** Stored lists override the defaults; anything missing or malformed falls back to the default. */
export const mergeListSettings = (
  stored: { key: string; value: unknown }[],
): Record<AppSettingListKeyType, string[]> => {
  const merged = { ...APP_SETTING_LIST_DEFAULTS };

  for (const { key, value } of stored) {
    if (isAppSettingListKey(key) && isStringList(value)) {
      const items = parseListText(value.join("\n"));
      if (items.length) merged[key] = items;
    }
  }

  return merged;
};
