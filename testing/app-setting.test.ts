import {
  parseListText,
  mergeListSettings,
  isAppSettingListKey,
} from "../src/utilities/app-setting.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import { APP_SETTING_LIST_DEFAULTS } from "../src/constants/app-setting.constant.ts";

test("parses one item per line without empties or duplicates", () => {
  assert.deepEqual(parseListText(" א \n\nב\r\nא\n  \nג"), ["א", "ב", "ג"]);
});

test("caps list length and item length", () => {
  const many = Array.from({ length: 100 }, (_, i) => `פריט ${i}`).join("\n");
  assert.equal(parseListText(many).length, 60);
  assert.equal(parseListText("x".repeat(500))[0]?.length, 120);
});

test("stored lists override defaults, others fall back", () => {
  const merged = mergeListSettings([
    { key: "cancelReasons", value: ["א", "ב"] },
    { key: "unitStatuses", value: [] },
    { key: "itemStages", value: "not a list" },
    { key: "company", value: ["x"] },
  ]);

  assert.deepEqual(merged.cancelReasons, ["א", "ב"]);
  assert.deepEqual(merged.unitStatuses, APP_SETTING_LIST_DEFAULTS.unitStatuses);
  assert.deepEqual(merged.itemStages, APP_SETTING_LIST_DEFAULTS.itemStages);
  assert.equal(isAppSettingListKey("company"), false);
});

test("ships the prototype defaults", () => {
  assert.equal(APP_SETTING_LIST_DEFAULTS.planChecklist.length, 10);
  assert.equal(APP_SETTING_LIST_DEFAULTS.unitStatuses[1], "בטיפול");
});
