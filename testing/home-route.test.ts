import { test } from "node:test";
import assert from "node:assert/strict";
import { homeRedirectFor } from "../src/utilities/home-route.utility.ts";

const user = (permissions: string[]) =>
  ({ permissions }) as unknown as Parameters<typeof homeRedirectFor>[0];

test("billing users without tasks land on the dashboard, others on the board", () => {
  assert.equal(homeRedirectFor(user(["payments.record", "projects.read"])), "/dashboard");
  assert.equal(homeRedirectFor(user(["projects.read"])), "/projects");
  assert.equal(homeRedirectFor(user(["payments.record"])), "/projects");
});
