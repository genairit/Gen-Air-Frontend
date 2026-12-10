import {
  groupMyCases,
  isUrgentTask,
  projectKeyOf,
  openItemCount,
  summarizeMyTasks,
  projectFilterOptions,
  apartmentFilterOptions,
} from "../src/utilities/my-cases.utility.ts";

import { test } from "node:test";
import assert from "node:assert/strict";
import type { IApiTask } from "../src/interfaces/task.interface.ts";

const NOW = new Date(2026, 11, 8, 10);

const task = (over: Partial<IApiTask>): IApiTask =>
  ({
    id: "t",
    title: "משימה",
    isUrgent: false,
    updatedAt: "2026-12-01T10:00:00Z",
    dueDate: null,
    status: "to_do",
    projectId: null,
    customerId: null,
    project: null,
    customer: null,
    ...over,
  }) as IApiTask;

test("a task is urgent when flagged or due today or earlier", () => {
  assert.equal(isUrgentTask(task({ isUrgent: true }), NOW), true);
  assert.equal(isUrgentTask(task({ dueDate: "2026-12-08" }), NOW), true);
  assert.equal(isUrgentTask(task({ dueDate: "2026-12-07" }), NOW), true);
  assert.equal(isUrgentTask(task({ dueDate: "2026-12-09" }), NOW), false);
  assert.equal(isUrgentTask(task({}), NOW), false);
});

test("counts urgent, waiting and approval tasks", () => {
  const counts = summarizeMyTasks(
    [
      task({ isUrgent: true }),
      task({ status: "waiting_for_response" }),
      task({ status: "sent_for_approval" }),
      task({ status: "in_progress" }),
    ],
    NOW,
  );
  assert.deepEqual(counts, { urgent: 1, waiting: 1, approval: 1 });
});

test("groups tasks of one project into one case and sorts it into a section", () => {
  const project = { id: "p1", name: "בניין א", code: "1" };
  const cases = groupMyCases(
    [
      task({ id: "a", projectId: "p1", project, status: "waiting_for_response" }),
      task({ id: "b", projectId: "p1", project, status: "sent_for_approval" }),
      task({
        id: "c",
        projectId: "p2",
        project: { id: "p2", name: "בניין ב", code: "2" },
        isUrgent: true,
      }),
    ],
    NOW,
  );
  assert.equal(cases.length, 2);
  const a = cases.find(item => item.projectId === "p1");
  const b = cases.find(item => item.projectId === "p2");
  assert.equal(a?.tasks.length, 2);
  assert.equal(a?.section, "waiting");
  assert.equal(b?.section, "urgent");
});

test("a case with some active work is mine, not waiting", () => {
  const project = { id: "p1", name: "בניין א", code: "1" };
  const [only] = groupMyCases(
    [
      task({ projectId: "p1", project, status: "waiting_for_response" }),
      task({ id: "x", projectId: "p1", project, status: "in_progress" }),
    ],
    NOW,
  );
  assert.equal(only.section, "mine");
});

test("project filter lists each project once and a no-project entry", () => {
  const project = { id: "p1", name: "בניין א", code: "1" };
  const options = projectFilterOptions([
    task({ projectId: "p1", project }),
    task({ id: "z", projectId: "p1", project }),
    task({ id: "y" }),
  ]);
  assert.equal(options.length, 2);
  assert.ok(options.some(option => option.value === "p1"));
  assert.ok(options.some(option => option.value === "—"));
});

test("an apartment task counts under its building and feeds the apartment filter", () => {
  const building = { id: "b1", name: "מגדל", code: "1" };
  const apartment = { id: "a1", name: "דירה 3", code: "2", parentProject: building };
  const tasks = [
    task({
      id: "x",
      projectId: "a1",
      project: apartment,
      caseChecklist: [{ id: "i", text: "א", done: false }],
    }),
    task({ id: "y", projectId: "b1", project: building }),
  ];
  assert.equal(projectFilterOptions(tasks).length, 1);
  assert.equal(projectKeyOf(tasks[0]), "b1");
  const apartments = apartmentFilterOptions(tasks, "b1");
  assert.deepEqual(apartments.map(option => option.value).sort(), ["a1", "b1"]);
  assert.equal(openItemCount(tasks[0]), 1);
});
