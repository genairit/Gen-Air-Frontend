import {
  cleanAnswers,
  questionnaireFacts,
} from "../src/utilities/project-questionnaire.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";

test("facts list only what was answered, payment lines joined", () => {
  assert.deepEqual(questionnaireFacts(null), []);
  assert.deepEqual(
    questionnaireFacts({ mamad: 'עומ"ר', payWith: "מול היזם", payHow: "העברה", sprinklers: "כן" }),
    ['התקן ממ"ד: עומ"ר', "תשלום מול היזם – העברה", "ספרינקלרים: כן"],
  );
  assert.deepEqual(questionnaireFacts({ special: "לתאם מראש" }), ["לתאם מראש"]);
});

test("empty and blank answers are dropped before saving", () => {
  assert.deepEqual(cleanAnswers({ mamad: "", special: "  ", payHow: "מזומן" }), {
    payHow: "מזומן",
  });
});
