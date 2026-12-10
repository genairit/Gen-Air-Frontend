import {
  buildContextCrumbs,
  buildContextActions,
  resolveContextRoute,
} from "../src/utilities/context-bar.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IApiAuthorizedUser } from "../src/interfaces/api.interface.ts";

const user = (permissions: string[]) => ({ permissions }) as unknown as IApiAuthorizedUser;

test("finds the project behind a project, apartment or new-quotation page", () => {
  assert.equal(resolveContextRoute("/projects/p1").projectId, "p1");
  assert.equal(resolveContextRoute("/projects/new").projectId, null);
  assert.equal(resolveContextRoute("/projects/p1/apartments/new").projectId, null);
  assert.equal(resolveContextRoute("/projects/p1/edit").projectId, "p1");
  assert.equal(resolveContextRoute("/projects/p1/quotations/new").projectId, "p1");
  assert.equal(resolveContextRoute("/projects/b1/apartments/a1").projectId, "a1");
  assert.equal(resolveContextRoute("/quotations").projectId, null);
});

test("finds the client on a client page", () => {
  assert.equal(resolveContextRoute("/customers/c1").customerId, "c1");
  assert.equal(resolveContextRoute("/tasks").customerId, null);
});

test("crumbs are building, apartment and client", () => {
  const crumbs = buildContextCrumbs({
    id: "a1",
    name: "דירה 14",
    parentProject: { id: "b1", name: "בניין הרצל" },
    customer: { id: "c1", name: "משה כהן" },
  });
  assert.deepEqual(
    crumbs.map(crumb => crumb.label),
    ["בניין הרצל", "דירה 14", "משה כהן"],
  );
  assert.equal(crumbs[0].to, "/projects/b1");
  assert.equal(crumbs[2].to, "/customers/c1");
});

test("a project without a building or client has just its own crumb; none without a project", () => {
  assert.equal(buildContextCrumbs({ id: "p1", name: "וילה" }).length, 1);
  assert.deepEqual(buildContextCrumbs(null), []);
});

test("actions follow permissions, and a quotation needs a project", () => {
  const all = user(["customers.create", "quotations.create", "projects.create"]);
  const none = buildContextActions(all, "/tasks", { projectId: null, customerId: null });
  assert.deepEqual(
    none.map(action => action.id),
    ["customer", "project"],
  );
  const inProject = buildContextActions(all, "/projects/p1", { projectId: "p1", customerId: null });
  assert.deepEqual(
    inProject.map(action => action.id),
    ["customer", "quotation", "project"],
  );
  assert.equal(inProject[1].to, "/projects/p1/quotations/new");
  assert.deepEqual(
    buildContextActions(user([]), "/tasks", { projectId: null, customerId: null }),
    [],
  );
});

test("no actions on the catalogue", () => {
  const all = user(["customers.create", "quotations.create", "projects.create"]);
  assert.deepEqual(
    buildContextActions(all, "/catalogue", { projectId: null, customerId: null }),
    [],
  );
});

test("a case-drawer action opens over the project page for people who can read projects and tasks", () => {
  const reader = user(["projects.read", "tasks.read"]);
  const actions = buildContextActions(reader, "/projects/p1", {
    projectId: "p1",
    customerId: null,
  });
  assert.deepEqual(
    actions.map(action => action.id),
    ["case"],
  );
  assert.equal(actions[0].to, "/projects/p1?case=1");
  assert.deepEqual(
    buildContextActions(reader, "/tasks", { projectId: null, customerId: null }),
    [],
  );
});
