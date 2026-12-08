import {
  isTaskOverdue,
  getTaskLinkKind,
  getTaskLinkName,
  getTaskCustomer,
  toDateInputValue,
  findTaskAssignee,
  buildTaskLinkPath,
  formatTaskDueFull,
  getTaskFormErrors,
  formatTaskDueShort,
  formatTaskDueLabel,
  toCreateTaskPayload,
  countTaskFormErrors,
  formatTransitionAuthor,
  toInitialTaskFormValues,
  isWaitingChoiceIncomplete,
  toProjectTaskAssigneeOptions,
} from "../src/utilities/task.utility";

import {
  isApiTask,
  isApiTaskTransition,
  isProtectedTaskSlot,
} from "../src/utilities/guards/task.guard";

import moment from "moment";
import { test } from "node:test";
import assert from "node:assert/strict";
import { DATE_FORMAT } from "../src/constants/date.constants";
import { TASK_STATUSES } from "../src/constants/task.constant";
import { USER_ROLES } from "../src/constants/user-role.constant";
import { TASK_TYPES } from "../src/constants/task-type.constant";
import { createTask, project, engineer } from "./project-tasks.fixture";
import type { ITaskFormValues } from "../src/interfaces/task.interface";
import { getTaskEdit, toTaskEditValues } from "../src/utilities/task-form.utility";
import { EMPTY_TASK_FORM, POOL_ASSIGNEE_ID, TASK_LINK_KINDS } from "../src/constants/task.constant";

const formValues: ITaskFormValues = {
  ...EMPTY_TASK_FORM,
  projectId: project.id,
  title: "  טיפול בפרויקט  ",
  description: "  תיאור העבודה  ",
  assigneeOptionId: POOL_ASSIGNEE_ID,
};

test("task payload keeps the deliberately selected type and project, ignoring stale customer choices", () => {
  const staleDraft = {
    ...formValues,
    customerId: "old-customer",
    linkKind: TASK_LINK_KINDS.CUSTOMER,
    taskType: TASK_TYPES.QUOTATION,
  };
  assert.deepEqual(toCreateTaskPayload(staleDraft), {
    projectId: project.id,
    taskType: TASK_TYPES.QUOTATION,
    title: "טיפול בפרויקט",
    description: "תיאור העבודה",
    assigneeId: null,
    dueDate: null,
  });
  assert.deepEqual(getTaskFormErrors(staleDraft), {});
});

test("a task that starts out waiting sends its status and who, and needs a who", () => {
  const waiting = {
    ...formValues,
    waitingStatus: "sent_for_approval" as const,
    waitingFor: " אדריכל ",
  };
  const payload = toCreateTaskPayload(waiting);
  assert.equal(payload?.status, "sent_for_approval");
  assert.equal(payload?.waitingFor, "אדריכל");
  assert.equal(isWaitingChoiceIncomplete(waiting), false);
  assert.equal(isWaitingChoiceIncomplete({ ...waiting, waitingFor: "  " }), true);
  assert.equal(isWaitingChoiceIncomplete(formValues), false);
  assert.equal(
    toCreateTaskPayload(formValues) && "status" in toCreateTaskPayload(formValues)!,
    false,
  );
});

test("a customer-only or missing-project draft cannot create a new task", () => {
  const missingProject = { ...formValues, projectId: null, customerId: "old-customer" };
  assert.equal(toCreateTaskPayload(missingProject), null);
  assert.equal(getTaskFormErrors(missingProject).projectId, "חסר תיק למשימה");
  assert.equal(countTaskFormErrors(missingProject), 1);
});

test("protected task lookup accepts exact occupied slots and rejects General", () => {
  assert.equal(
    isProtectedTaskSlot({ id: "task-1", taskType: TASK_TYPES.QUOTATION, available: true }),
    true,
  );
  assert.equal(
    isProtectedTaskSlot({ id: "task-2", taskType: TASK_TYPES.PLANNING, available: false }),
    true,
  );
  assert.equal(
    isProtectedTaskSlot({ id: "task-3", taskType: TASK_TYPES.GENERAL, available: true }),
    false,
  );
});

test("blank due date is optional but required content and assignment choice stay validated", () => {
  assert.deepEqual(getTaskFormErrors(formValues), {});
  assert.equal(countTaskFormErrors(formValues), 0);
  const emptyContent = { ...formValues, title: " ", description: " ", assigneeOptionId: null };
  assert.deepEqual(Object.keys(getTaskFormErrors(emptyContent)).sort(), [
    "assigneeOptionId",
    "description",
    "title",
  ]);
});

test("supplied due dates accept today/future and reject past or invalid calendar dates", () => {
  const today = moment().format(DATE_FORMAT.DATE_INPUT);
  const tomorrow = moment().add(1, "day").format(DATE_FORMAT.DATE_INPUT);
  const yesterday = moment().subtract(1, "day").format(DATE_FORMAT.DATE_INPUT);
  assert.deepEqual(getTaskFormErrors({ ...formValues, dueDate: today }), {});
  assert.deepEqual(getTaskFormErrors({ ...formValues, dueDate: tomorrow }), {});
  assert.ok(getTaskFormErrors({ ...formValues, dueDate: yesterday }).dueDate);
  assert.ok(getTaskFormErrors({ ...formValues, dueDate: "2026-02-31" }).dueDate);
  assert.ok(getTaskFormErrors({ ...formValues, dueDate: "not-a-date" }).dueDate);
  assert.equal(toCreateTaskPayload({ ...formValues, dueDate: tomorrow })?.dueDate, tomorrow);
});

test("initial project context is selected without storing a second customer association", () => {
  const initial = toInitialTaskFormValues(project);
  assert.equal(initial.projectId, project.id);
  assert.equal("customerId" in initial, false);
  assert.equal("linkKind" in initial, false);
  assert.equal(toInitialTaskFormValues(null).projectId, null);
  assert.equal(toInitialTaskFormValues(project).dueDate, "");
});

test("apartment task options recommend its engineer and resolve urgent recipient beyond the first user page", () => {
  const apartment = {
    ...project,
    parentProjectId: "building-1",
    members: [{ id: "member-1", role: USER_ROLES.ENGINEER, userId: engineer.id, user: engineer }],
  };
  const options = toProjectTaskAssigneeOptions([], apartment);
  assert.equal(options[0].id, engineer.id);
  assert.match(options[0].label, /העובד ההנדסי של הדירה/);
  assert.equal(findTaskAssignee([], apartment, engineer.id)?.id, engineer.id);
});

test("inactive apartment engineers are not selectable as task assignees", () => {
  const inactive = { ...engineer, deletedAt: "2026-11-01T00:00:00.000Z" };
  const apartment = {
    ...project,
    parentProjectId: "building-1",
    members: [{ id: "member-1", role: USER_ROLES.ENGINEER, userId: inactive.id, user: inactive }],
  };
  assert.deepEqual(
    toProjectTaskAssigneeOptions([], apartment).map(option => option.id),
    [POOL_ASSIGNEE_ID],
  );
});

test("engineering leads can be selected for engineer tasks", () => {
  const lead = {
    ...engineer,
    id: "engineering-lead-1",
    role: USER_ROLES.ENGINEERING_LEAD,
    assignedRoles: [USER_ROLES.ENGINEERING_LEAD],
  };
  const options = toProjectTaskAssigneeOptions([lead], null);
  assert.ok(options.some(option => option.id === lead.id));
});

test("undated tasks show an explicit label and never become overdue", () => {
  const task = createTask();
  assert.equal(isTaskOverdue(task), false);
  assert.equal(formatTaskDueShort(task), "ללא תאריך יעד");
  assert.equal(formatTaskDueLabel(task), "ללא תאריך יעד");
  assert.equal(formatTaskDueFull(task), "ללא תאריך יעד");
  assert.equal(toDateInputValue(null), "");
  assert.equal(toDateInputValue("2026-10-30T12:00:00.000Z"), "2026-10-30");
});

test("response guard accepts all three persisted types and rejects missing or invalid types", () => {
  Object.values(TASK_TYPES).forEach(taskType => {
    assert.equal(isApiTask(createTask({ taskType })), true);
  });
  const missingType = { ...createTask() };
  Reflect.deleteProperty(missingType, "taskType");
  assert.equal(isApiTask(missingType), false);
  assert.equal(isApiTask({ ...createTask(), taskType: "unknown" }), false);
  assert.equal(isApiTask({ ...createTask(), taskType: null }), false);
  assert.equal(isApiTask({ ...createTask(), dueDate: 12 }), false);
});

test("legacy customer-only tasks remain readable with their existing association", () => {
  const customer = { id: "customer-legacy", name: "לקוח היסטורי" };
  const legacy = createTask({ projectId: null, project: null, customerId: customer.id, customer });
  assert.equal(isApiTask(legacy), true);
  assert.equal(getTaskLinkKind(legacy), TASK_LINK_KINDS.CUSTOMER);
  assert.equal(getTaskLinkName(legacy), customer.name);
  assert.deepEqual(getTaskCustomer(legacy), customer);
  assert.equal(buildTaskLinkPath(legacy), "/customers/customer-legacy");
});

test("legacy dual-link tasks continue resolving the customer through the project", () => {
  const currentCustomer = { id: "customer-current", name: "לקוח הפרויקט" };
  const legacy = createTask({
    customerId: "customer-stale",
    customer: { id: "customer-stale", name: "ישן" },
    project: {
      ...createTask().project,
      id: project.id,
      code: project.code,
      name: project.name,
      customer: currentCustomer,
    },
  });
  assert.deepEqual(getTaskCustomer(legacy), currentCustomer);
  assert.equal(getTaskLinkKind(legacy), TASK_LINK_KINDS.PROJECT);
  assert.equal(buildTaskLinkPath(legacy), "/projects/project-1");
});

test("task history displays recorded role snapshots and omits unknown legacy roles", () => {
  const author = {
    id: "user-1",
    email: "rina@example.com",
    phone: "0524418230",
    firstName: "Rina",
    lastName: "Example",
    employeeNumber: "104",
    deletedAt: null,
    role: USER_ROLES.FINANCE,
    assignedRoles: [USER_ROLES.FINANCE],
  };
  const transition = {
    id: "transition-1",
    taskId: "task-1",
    changedById: author.id,
    changedByRole: USER_ROLES.ENGINEER,
    changedBy: author,
    fromStatus: TASK_STATUSES.TO_DO,
    toStatus: TASK_STATUSES.IN_PROGRESS,
    createdAt: "2026-10-14T10:00:00.000Z",
  };

  assert.equal(formatTransitionAuthor(transition), "Rina Example (עובד הנדסי)");
  assert.equal(formatTransitionAuthor({ ...transition, changedBy: null }), "—");
  assert.equal(formatTransitionAuthor({ ...transition, changedByRole: null }), "Rina Example");
  assert.equal(isApiTaskTransition({ ...transition, changedByRole: null }), true);
  assert.equal(isApiTaskTransition({ ...transition, changedByRole: "unknown-role" }), false);
  const missingSnapshot = { ...transition };
  Reflect.deleteProperty(missingSnapshot, "changedByRole");
  assert.equal(isApiTaskTransition(missingSnapshot), false);
});

test("task edits validate changed fields and preserve locked or legacy values", () => {
  const task = createTask({ dueDate: "2020-01-01", description: null, projectId: null });
  const initialValues = toTaskEditValues(task);
  const edit = (patch: Partial<ITaskFormValues>, canEdit: boolean, canAssign: boolean) =>
    getTaskEdit({ initialValues, values: { ...initialValues, ...patch }, canEdit, canAssign });
  assert.deepEqual(edit({ title: "New", projectId: "other" }, true, false), {
    changes: { title: "New" },
    errors: {},
  });
  assert.deepEqual(edit({ title: "New", dueDate: "", assigneeOptionId: "user" }, false, true), {
    changes: { assigneeId: "user" },
    errors: {},
  });
  assert.deepEqual(edit({ dueDate: "", assigneeOptionId: "user" }, true, false), {
    changes: { dueDate: null },
    errors: {},
  });
  assert.ok(edit({ dueDate: "2020-01-02" }, true, true).errors.dueDate);
  assert.ok(edit({ title: "" }, true, true).errors.title);
  assert.ok(edit({ assigneeOptionId: null }, false, true).errors.assigneeOptionId);
});
