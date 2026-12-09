import { test } from "node:test";
import assert from "node:assert/strict";
import { getGreeting, buildGreetingSubtitle } from "../src/utilities/greeting.utility.ts";

test("picks the greeting by hour of day", () => {
  assert.equal(getGreeting(8), "בוקר טוב");
  assert.equal(getGreeting(13), "צהריים טובים");
  assert.equal(getGreeting(19), "ערב טוב");
  assert.equal(getGreeting(2), "לילה טוב");
});

test("greets by first name only", () => {
  assert.equal(buildGreetingSubtitle("דנה כהן", 8), "בוקר טוב, דנה");
  assert.equal(buildGreetingSubtitle("  ", 8), "בוקר טוב");
});
