import { test } from "node:test";
import assert from "node:assert/strict";
import { homeRedirectFor, firstLandingRedirectFor } from "../src/utilities/home-route.utility.ts";

const user = (permissions: string[]) =>
  ({ permissions }) as unknown as Parameters<typeof homeRedirectFor>[0];

test("billing users without tasks land on the dashboard, others on the board", () => {
  assert.equal(homeRedirectFor(user(["payments.record", "projects.read"])), "/dashboard");
  assert.equal(homeRedirectFor(user(["projects.read"])), "/projects");
  assert.equal(homeRedirectFor(user(["payments.record"])), "/projects");
});

test("a billing user's first landing in a session is the dashboard, later visits show the page", () => {
  const billing = user(["payments.record", "projects.read", "tasks.read"]);
  assert.equal(firstLandingRedirectFor(billing, false), "/dashboard");
  assert.equal(firstLandingRedirectFor(billing, true), null);
  assert.equal(firstLandingRedirectFor(user(["tasks.read"]), false), null);
});
