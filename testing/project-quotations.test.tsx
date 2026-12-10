import { test, mock } from "node:test";
import assert from "node:assert/strict";
import Tabs from "../src/components/Tabs/Tabs";
import Chip from "../src/components/Chip/Chip";
import Card from "../src/components/Card/Card";
import { act, create } from "react-test-renderer";
import { project } from "./project-tasks.fixture";
import Button from "../src/components/Button/Button";
import { quotationFixture } from "./quotation.fixture";
import { setSession } from "../src/store/session.store";
import { createCustomer } from "./customer-projects.fixture";
import { API_ENDPOINTS } from "../src/constants/api.constant";
import { ROUTE_PATHS } from "../src/constants/routes.constant";
import { USER_ROLES } from "../src/constants/user-role.constant";
import { projectService } from "../src/services/project.service";
import { httpClient } from "../src/services/http-client.service";
import { PERMISSIONS } from "../src/constants/permission.constant";
import InlineError from "../src/components/InlineError/InlineError";
import SelectField from "../src/components/SelectField/SelectField";
import { quotationService } from "../src/services/quotation.service";
import LoadingState from "../src/components/LoadingState/LoadingState";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useHashTargetFocus } from "../src/hooks/hash-target-focus.hook";
import { drawingService } from "../src/services/engineering-drawing.service";
import type { IProjectQuotation } from "../src/interfaces/quotation.interface";
import ProjectPlansCard from "../src/pages/project/components/ProjectPlansCard";
import { projectActivityService } from "../src/services/project-activity.service";
import ProjectWorkspace from "../src/components/ProjectWorkspace/ProjectWorkspace";
import { buildProjectQuotationCreatePath } from "../src/constants/navigation.constant";
import ProjectQuotationCard from "../src/pages/project/components/ProjectQuotationCard";
import { createMemoryRouter, RouterProvider, type InitialEntry } from "react-router-dom";
import ProjectFilesWorkspace from "../src/pages/project/components/ProjectFilesWorkspace";
import ProjectQuotationsCard from "../src/pages/project/components/ProjectQuotationsCard";
import EstimateOutputs from "../src/pages/engineering-estimates/components/EstimateOutputs";
import ProjectQuotationCreatePage from "../src/pages/quotations/ProjectQuotationCreatePage";
import type { IEngineeringEstimate } from "../src/interfaces/engineering-estimate.interface";
import ProjectPlanUploadButton from "../src/pages/project/components/ProjectPlanUploadButton";
import EngineeringDrawingReview from "../src/pages/project/components/EngineeringDrawingReview";
import { ESTIMATE_ENDPOINT, ESTIMATE_SETUP } from "../src/constants/engineering-estimate.constant";
import ProjectQuotationCreateButton from "../src/pages/project/components/ProjectQuotationCreateButton";
import GeneratedEstimateApproval from "../src/pages/engineering-estimates/components/GeneratedEstimateApproval";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
Reflect.set(globalThis, "window", new EventTarget());

const projectRow = (changes: Partial<IProjectQuotation>): IProjectQuotation => ({
  ...quotationFixture(),
  customerName: "יזם בדיקה",
  projectName: "מגדלי הבדיקה",
  projectRole: "primary",
  sharedFromCode: null,
  sharedCount: 0,
  sharedApartmentNumbers: [],
  ...changes,
});

const settle = () =>
  act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });

const renderAt = async (
  element: React.ReactElement,
  path: InitialEntry = "/",
  routePattern = "*",
  createNodeMock?: (element: React.ReactElement) => unknown,
) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const router = createMemoryRouter(
    [
      {
        path: routePattern,
        element: <QueryClientProvider client={client}>{element}</QueryClientProvider>,
      },
      { path: "/quotations/:quotationId", element: <p>quotation</p> },
    ],
    { initialEntries: [path] },
  );
  const state = { renderer: null as ReturnType<typeof create> | null };
  await act(async () => {
    state.renderer = create(<RouterProvider router={router} />, { createNodeMock });
  });
  return {
    router,
    root: () => state.renderer!.root,
    close: async () => {
      await act(async () => state.renderer?.unmount());
      client.clear();
      router.dispose();
    },
  };
};

const chipLabels = (root: () => ReturnType<typeof create>["root"]) =>
  root()
    .findAllByType(Chip)
    .map(chip => chip.props.label);

test("project quotations card shows loading, then both sharing row variants", async () => {
  const gate = Promise.withResolvers<{
    total: number;
    nextCursor: null;
    items: IProjectQuotation[];
  }>();
  const list = mock.method(quotationService, "projectQuotations", () => gate.promise);
  const view = await renderAt(
    <ProjectQuotationsCard projectId="building" />,
    "/projects/building?tab=quotations",
  );
  try {
    assert.equal(view.root().findAllByType(LoadingState).length, 1);
    await act(async () => {
      gate.resolve({
        total: 3,
        nextCursor: null,
        items: [
          projectRow({
            id: "primary",
            sharedCount: 5,
            sharedApartmentNumbers: ["4", "7", "12", "15", "16"],
          }),
          projectRow({
            id: "shared",
            number: "2610-000002",
            status: "approved",
            projectRole: "shared",
            sharedFromCode: "BL-10001",
          }),
          projectRow({ id: "other-customer", customerName: "לקוח אחר", number: "2610-000003" }),
        ],
      });
    });
    await settle();
    const cards = view.root().findAllByType(Card);
    assert.deepEqual(
      cards.map(card => card.props.ariaLabel),
      [
        "2610-000001 · יזם בדיקה · טיוטה",
        "2610-000002 · יזם בדיקה · אושרה – לשליחה",
        "2610-000003 · לקוח אחר · טיוטה",
      ],
    );
    assert.equal(view.root().findAllByType("time").length, 3);
    assert.ok(cards[0].findAllByType("bdi").some(node => node.children.includes("יזם בדיקה")));
    assert.ok(cards[0].findAllByType("bdi").every(node => !node.children.includes("אלקטרה")));
    assert.deepEqual(chipLabels(view.root), ["משותפת ל-5 דירות", "משותפת מבניין ⁨BL-10001⁩"]);
    const preview = view.root().findAll(node => node.type === "bdi");
    assert.ok(preview.some(node => node.children.includes("דירות 4, 7, 12 +2")));
    await act(() => view.root().findAllByType(ProjectQuotationCard)[0].props.onOpen());
    assert.equal(view.router.state.location.pathname, "/quotations/primary");
    assert.equal(view.router.state.location.hash, "#apartment-sharing");
    assert.deepEqual(view.router.state.location.state, {
      quotationReturnTo: "/projects/building?tab=quotations",
    });
  } finally {
    await view.close();
    list.mock.restore();
  }
});

test("project quotations card shows an empty state and no chips for unshared rows", async () => {
  const list = mock.method(quotationService, "projectQuotations", async () => ({
    total: 0,
    nextCursor: null,
    items: [],
  }));
  const view = await renderAt(<ProjectQuotationsCard projectId="apartment" />);
  try {
    await settle();
    const texts = view
      .root()
      .findAll(node => node.props.children === "אין עדיין הצעות מחיר בתיק זה.");
    assert.ok(texts.length > 0);
    assert.equal(view.root().findAllByType(ProjectQuotationCard).length, 0);
  } finally {
    await view.close();
    list.mock.restore();
  }
});

test("project quotations card retries after an error and appends on scroll", async () => {
  const responses = [
    () => Promise.reject(new Error("שגיאת רשת")),
    async () => ({ total: 2, nextCursor: "next", items: [projectRow({ id: "first" })] }),
    async () => ({ total: 2, nextCursor: null, items: [projectRow({ id: "second" })] }),
  ];
  const list = mock.method(quotationService, "projectQuotations", () => responses.shift()!());
  let reach: (() => void) | undefined;
  Reflect.set(
    globalThis,
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        reach = () =>
          callback(
            [
              {
                isIntersecting: true,
                boundingClientRect: { bottom: 0 },
              } as IntersectionObserverEntry,
            ],
            {} as IntersectionObserver,
          );
      }
      observe() {}
      disconnect() {}
    },
  );
  const view = await renderAt(<ProjectQuotationsCard projectId="building" />, "/", "*", () => ({}));
  const button = (text: string) =>
    view
      .root()
      .findAllByType(Button)
      .find(node => node.props.text === text);
  try {
    await settle();
    assert.equal(view.root().findAllByType(InlineError).length, 1);
    await act(() => button("נסה שוב")!.props.onClick());
    await settle();
    assert.equal(view.root().findAllByType(InlineError).length, 0);
    assert.equal(view.root().findAllByType(ProjectQuotationCard).length, 1);
    assert.ok(reach, "the scroll observer is mounted");
    await act(() => reach?.());
    await settle();
    assert.deepEqual(
      view
        .root()
        .findAllByType(ProjectQuotationCard)
        .map(row => row.props.quotation.id),
      ["first", "second"],
    );
    assert.equal(button("טען עוד הצעות"), undefined);
    assert.deepEqual(
      list.mock.calls.map(call => call.arguments),
      [
        ["building", null],
        ["building", null],
        ["building", "next"],
      ],
    );
  } finally {
    await view.close();
    list.mock.restore();
    Reflect.deleteProperty(globalThis, "IntersectionObserver");
  }
});

const HashProbe = ({ ready }: { ready: boolean }) => {
  useHashTargetFocus({
    ready,
    targetId: "apartment-sharing",
    focusId: "apartment-sharing-heading",
  });
  return null;
};

const withFakeDocument = () => {
  const calls: string[] = [];
  const element = (id: string) => ({
    scrollIntoView: () => calls.push(`scroll:${id}`),
    focus: () => calls.push(`focus:${id}`),
  });
  Reflect.set(globalThis, "document", { getElementById: (id: string) => element(id) });
  Reflect.set(globalThis.window, "matchMedia", () => ({ matches: true }));
  return {
    calls,
    restore: () => {
      Reflect.deleteProperty(globalThis, "document");
      Reflect.deleteProperty(globalThis.window, "matchMedia");
    },
  };
};

for (const [name, path, ready, expected] of [
  [
    "targeted and ready",
    "/#apartment-sharing",
    true,
    ["scroll:apartment-sharing", "focus:apartment-sharing-heading"],
  ],
  ["targeted but not ready", "/#apartment-sharing", false, []],
  ["ready without the hash", "/", true, []],
  ["ready with another hash", "/#other", true, []],
] as const) {
  test(`hash target focus: ${name}`, async () => {
    const fake = withFakeDocument();
    const view = await renderAt(<HashProbe ready={ready} />, path);
    try {
      assert.deepEqual(fake.calls, expected);
    } finally {
      await view.close();
      fake.restore();
    }
  });
}

test("the active project quotations tab offers its create action only to creators, including on an empty project", async () => {
  const basePath = "/projects/building";
  const readSession = {
    accessToken: "project-quotation-test",
    user: {
      id: "reader",
      email: "",
      phone: "",
      lastName: "",
      firstName: "",
      employeeNumber: "",
      deletedAt: null,
      role: USER_ROLES.SECRETARY,
      assignedRoles: [USER_ROLES.SECRETARY],
      permissions: [PERMISSIONS.QUOTATIONS_READ],
    },
  };
  setSession(readSession);
  const view = await renderAt(
    <ProjectWorkspace
      header={null}
      defaultTab="details"
      panels={[
        { id: "details", label: "פרטים", content: "פרטים" },
        {
          id: "quotations",
          label: "הצעות מחיר",
          content: "אין עדיין הצעות מחיר בתיק זה.",
          action: (
            <ProjectQuotationCreateButton
              project={{ ...project, id: "building", parentProjectId: "parent" }}
            />
          ),
        },
      ]}
    />,
    basePath,
  );
  const createButtons = () =>
    view
      .root()
      .findAllByType(Button)
      .filter(node => node.props.text === "הצעת מחיר חדשה");
  try {
    await act(() => view.router.navigate(basePath + "?tab=quotations"));
    assert.equal(createButtons().length, 0);
    await act(() =>
      setSession({
        ...readSession,
        user: {
          ...readSession.user,
          permissions: [PERMISSIONS.QUOTATIONS_READ, PERMISSIONS.QUOTATIONS_CREATE],
        },
      }),
    );
    assert.equal(createButtons().length, 1);
    await act(() => view.router.navigate(basePath + "?tab=details"));
    assert.equal(createButtons().length, 0);
    await act(() => view.router.navigate(basePath + "?tab=quotations"));
    await act(() => createButtons()[0].props.onClick());
    const location = view.router.state.location;
    assert.equal(location.pathname + location.search, buildProjectQuotationCreatePath("building"));
    assert.deepEqual(location.state, { quotationReturnTo: basePath + "?tab=quotations" });
  } finally {
    await view.close();
    setSession(null);
  }
});

const renderCreation = () =>
  renderAt(
    <ProjectQuotationCreatePage />,
    {
      pathname: buildProjectQuotationCreatePath(project.id),
      state: {
        quotationReturnTo: "/projects/building/apartments/" + project.id + "?tab=quotations",
      },
    },
    ROUTE_PATHS.PROJECT_QUOTATION_CREATE,
  );

test("creating from a project posts its own customer and project, and a failed save can be retried", async t => {
  const customer = createCustomer();
  const selected = { ...project, customerId: customer.id, customer };
  const read = t.mock.method(projectService, "getById", async () => selected);
  const post = t.mock.method(httpClient, "post", async () => ({ data: quotationFixture() }));
  post.mock.mockImplementationOnce(async () => {
    throw new Error("unavailable");
  });
  const view = await renderCreation();
  const createButton = () =>
    view
      .root()
      .findAllByType(Button)
      .find(node => node.props.text === "יצירת הצעה")!;
  try {
    await settle();
    assert.deepEqual(
      read.mock.calls.map(call => call.arguments),
      [[selected.id]],
    );
    const identity = view
      .root()
      .findAllByType("div")
      .find(
        node =>
          node.children.includes(selected.name) && node.children.includes(" · " + customer.name),
      );
    assert.ok(identity, "shows project and linked customer before saving");
    const origin = view.router.state.location;
    await act(() => createButton().props.onClick());
    await settle();
    assert.equal(
      view.root().findByType(InlineError).props.message,
      "הפעולה נכשלה. נסה שוב בעוד רגע.",
    );
    assert.equal(view.router.state.location.pathname, origin.pathname);
    await act(() => createButton().props.onClick());
    await settle();
    const expectedRequest = [
      API_ENDPOINTS.QUOTATIONS,
      { projectId: selected.id, customerId: customer.id, salesAgentId: null },
    ];
    assert.deepEqual(
      post.mock.calls.map(call => call.arguments),
      [expectedRequest, expectedRequest],
    );
    assert.equal(view.router.state.location.pathname, "/quotations/" + quotationFixture().id);
    assert.deepEqual(view.router.state.location.state, origin.state);
  } finally {
    await view.close();
  }
});

for (const [label, canHaveApartments, detailFieldSet] of [
  ["building", true, "company"],
  ["commercial", false, "company"],
] as const) {
  test(`a direct manual quotation route for a ${label} project offers manual creation without creating on mount`, async t => {
    t.mock.method(projectService, "getById", async () => ({
      ...project,
      parentProjectId: null,
      projectType: { ...project.projectType!, canHaveApartments, detailFieldSet },
    }));
    const post = t.mock.method(httpClient, "post");
    const view = await renderCreation();
    try {
      await settle();
      assert.ok(
        view
          .root()
          .findAllByType(Button)
          .some(node => node.props.text === "יצירת הצעה"),
      );
      assert.equal(post.mock.callCount(), 0);
    } finally {
      await view.close();
    }
  });
}

test("a project without a customer shows the prerequisite and cannot send a create request", async t => {
  t.mock.method(projectService, "getById", async () => ({
    ...project,
    customerId: null,
    customer: null,
  }));
  const post = t.mock.method(httpClient, "post");
  const view = await renderCreation();
  try {
    await settle();
    assert.equal(
      view.root().findByType(InlineError).props.message,
      "יש לקשר לקוח לתיק כדי ליצור הצעת מחיר.",
    );
    assert.equal(
      view
        .root()
        .findAllByType(Button)
        .filter(node => node.props.text === "יצירת הצעה").length,
      0,
    );
    assert.equal(post.mock.callCount(), 0);
  } finally {
    await view.close();
  }
});

const approvedEstimate: IEngineeringEstimate = {
  id: "estimate",
  name: "הערכת מיזוג",
  version: 5,
  approvedVersion: 5,
  subtotal: "120",
  scope: "hvac",
  status: "approved",
  setupStep: ESTIMATE_SETUP.COMPLETE,
  projectId: null,
  quotationId: null,
  quotationCustomerId: null,
  quotationUnavailable: false,
  plans: [],
  areas: [],
  questions: [],
  lines: [
    {
      sku: "AC-1",
      unit: "יח׳",
      areaId: "area",
      areaName: "קומה",
      quantity: "1",
      description: "מזגן",
      total: "120",
      unitPrice: "120",
      source: "manual",
      provenance: null,
      catalogueItemId: "air-conditioner",
    },
  ],
};

const renderEstimate = (estimate: IEngineeringEstimate) =>
  renderAt(
    <EstimateOutputs
      canEdit
      canApprove
      busy={false}
      canReadQuotation
      canBrowse={false}
      canCreateQuotation
      estimate={estimate}
      canExportQuotation={false}
      run={command => command()}
    />,
  );

test("Jenny shows one engineering approval before any quotation link, and permits zero-priced items without a sketch", async () => {
  const approve = mock.fn();
  const draft = {
    ...approvedEstimate,
    generatedFromPlans: true,
    status: "draft" as const,
    lines: approvedEstimate.lines.map(line => ({ ...line, unitPrice: "0" })),
    quotationId: "legacy-quote",
  };
  const panel = (estimate: IEngineeringEstimate, canApprove = true, canReadQuotation = true) =>
    renderAt(
      <GeneratedEstimateApproval
        busy={false}
        dirty={false}
        estimate={estimate}
        onApprove={approve}
        canApprove={canApprove}
        canReadQuotation={canReadQuotation}
      />,
    );
  const view = await panel(draft);
  try {
    const button = view.root().findByType(Button);
    assert.equal(button.props.text, "אישור כתב הכמויות");
    assert.equal(button.props.disabled, false);
    await act(() => button.props.onClick());
    assert.equal(approve.mock.callCount(), 1);
    assert.equal(view.root().findAllByType("a").length, 0);
  } finally {
    await view.close();
  }
  for (const estimate of [
    { ...draft, lines: [] },
    { ...draft, questions: [{ id: "q", prompt: "?", options: ["yes"], answer: null }] },
    { ...draft, lines: draft.lines.map(line => ({ ...line, quantity: "0" })) },
  ]) {
    const blocked = await panel(estimate);
    try {
      assert.equal(blocked.root().findByType(Button).props.disabled, true);
    } finally {
      await blocked.close();
    }
  }
  const reader = await panel(draft, false);
  try {
    assert.equal(reader.root().findAllByType(Button).length, 0);
  } finally {
    await reader.close();
  }
  for (const canRead of [true, false]) {
    const approved = await panel(
      { ...draft, status: "approved", quotationId: "approved-quote" },
      true,
      canRead,
    );
    try {
      assert.equal(approved.root().findAllByType(Button).length, 0);
      assert.deepEqual(
        approved
          .root()
          .findAllByType("a")
          .map(node => node.props.href),
        canRead ? ["/quotations/approved-quote"] : [],
      );
    } finally {
      await approved.close();
    }
  }
});

test("a generated estimate never offers manual quote creation or a required sketch", async () => {
  const view = await renderEstimate({
    ...approvedEstimate,
    generatedFromPlans: true,
    automaticQuotation: true,
    projectId: "project",
    quotationId: null,
  });
  try {
    const buttons = view
      .root()
      .findAllByType(Button)
      .map(node => node.props.text);
    assert.ok(!buttons.includes("יצירת טיוטת הצעת מחיר"));
    assert.ok(!buttons.includes("הורדת הסקיצה השמורה"));
  } finally {
    await view.close();
  }
});

test("dropping several estimate plans validates the batch and submits each file with the returned version", async t => {
  const submitted: { name: string; version: string }[] = [];
  t.mock.method(httpClient, "post", async (_url: string, data: FormData) => {
    submitted.push({ name: (data.get("file") as File).name, version: String(data.get("version")) });
    return { data: { ...approvedEstimate, version: 100 + submitted.length } };
  });
  const view = await renderEstimate(approvedEstimate);
  const file = (name: string) => new File(["sample"], name);
  const drop = async (names: string[]) => {
    const target = view
      .root()
      .findAllByType("div")
      .find(node => typeof node.props.onDrop === "function")!;
    await act(() =>
      target.props.onDrop({ preventDefault() {}, dataTransfer: { files: names.map(file) } }),
    );
    await settle();
  };
  try {
    assert.equal(
      view
        .root()
        .findAllByType("input")
        .find(node => node.props.type === "file")?.props.multiple,
      true,
    );
    await drop(["first.pdf", "invalid.txt"]);
    assert.deepEqual(submitted, []);
    await drop(["first.pdf", "second.png"]);
    assert.deepEqual(submitted, [
      { name: "first.pdf", version: "5" },
      { name: "second.png", version: "101" },
    ]);
  } finally {
    await view.close();
  }
});

test("a projectless approved estimate offers a new revision and cannot create a quotation", async t => {
  const post = t.mock.method(httpClient, "post");
  const patch = t.mock.method(httpClient, "patch", async () => ({}));
  const view = await renderEstimate(approvedEstimate);
  try {
    const buttons = view.root().findAllByType(Button);
    const draft = buttons.find(button => button.props.text === "יצירת טיוטת הצעת מחיר")!;
    assert.equal(draft.findByType("button").props.disabled, true);
    const revise = buttons.find(button => button.props.text === "פתיחת גרסה חדשה")!;
    assert.ok(!revise.findByType("button").props.disabled);
    await act(() => revise.props.onClick());
    assert.deepEqual(
      patch.mock.calls.map(call => call.arguments),
      [[ESTIMATE_ENDPOINT + "/estimate", { version: 5 }]],
    );
    assert.equal(post.mock.callCount(), 0);
  } finally {
    await view.close();
  }
});

test("an automatic project estimate also offers manual conversion", async () => {
  const view = await renderEstimate({
    ...approvedEstimate,
    projectId: "commercial",
    automaticQuotation: true,
    quotationCustomerId: "saved-customer",
  });
  try {
    await settle();
    assert.equal(
      view
        .root()
        .findAllByType(Button)
        .some(node => node.props.text === "יצירת טיוטת הצעת מחיר"),
      true,
    );
    assert.ok(
      view
        .root()
        .findAllByType("a")
        .some(node => node.props.href === "/projects/commercial?tab=quotations"),
    );
  } finally {
    await view.close();
  }
});

test("a linked approved estimate creates a quotation for its saved recipient", async t => {
  const estimate = {
    ...approvedEstimate,
    projectId: project.id,
    quotationCustomerId: "saved-customer",
  };
  const post = t.mock.method(httpClient, "post", async () => ({
    data: { quotationId: "estimate-quote" },
  }));
  const view = await renderEstimate(estimate);
  try {
    const buttons = view.root().findAllByType(Button);
    assert.equal(
      buttons.some(button => button.props.text === "פתיחת גרסה חדשה"),
      false,
    );
    const draft = buttons.find(button => button.props.text === "יצירת טיוטת הצעת מחיר")!;
    assert.ok(!draft.findByType("button").props.disabled);
    await act(() => draft.props.onClick());
    await settle();
    assert.deepEqual(
      post.mock.calls.map(call => call.arguments),
      [
        [
          ESTIMATE_ENDPOINT + "/estimate/quotation",
          { version: estimate.version, customerId: estimate.quotationCustomerId },
        ],
      ],
    );
    assert.equal(view.router.state.location.pathname, "/quotations/estimate-quote");
  } finally {
    await view.close();
  }
});

test("legacy engineering links replace the tab while preserving the project scope and entry state", async () => {
  const state = { returnTo: "/tasks" };
  const view = await renderAt(
    <ProjectWorkspace
      header={null}
      defaultTab="tasks"
      panels={[
        { id: "overview", label: "סקירה", content: "פרטי התיק" },
        { id: "tasks", label: "משימות", content: "משימות" },
      ]}
    />,
    {
      pathname: "/projects/building/apartments/unit",
      search: "?tab=engineering&filter=open",
      state,
    },
  );
  try {
    assert.equal(view.router.state.historyAction, "REPLACE");
    assert.equal(view.router.state.location.search, "?tab=overview&filter=open");
    assert.equal(view.router.state.location.pathname, "/projects/building/apartments/unit");
    assert.equal(view.router.state.location.state, state);
    const overview = view.root().findAll(node => node.props["data-project-panel"] === "overview");
    assert.ok(overview.some(panel => panel.props.hidden === false));
  } finally {
    await view.close();
  }
});

test("legacy drawing links open review only for drawing readers; switching back keeps other URL state", async t => {
  for (const canDraw of [true, false])
    await t.test(canDraw ? "drawing reader" : "Drive reader", async () => {
      const reviews = mock.method(drawingService, "list", async () => []);
      const drive = mock.method(
        projectActivityService,
        "getDriveContents",
        () => new Promise<never>(() => {}),
      );
      const view = await renderAt(
        <ProjectWorkspace
          header={null}
          defaultTab="overview"
          panels={[
            { id: "overview", label: "סקירה", content: "סקירה" },
            {
              id: "files",
              label: "קבצים",
              content: <ProjectFilesWorkspace projectId="unit" canDraw={canDraw} />,
            },
          ]}
        />,
        "/projects/building/apartments/unit?tab=drawings&filter=open",
      );
      try {
        assert.equal(view.router.state.historyAction, "REPLACE");
        assert.equal(
          view.router.state.location.search,
          canDraw ? "?tab=files&filter=open&fileView=review" : "?tab=files&filter=open",
        );
        assert.equal(reviews.mock.callCount(), canDraw ? 1 : 0);
        assert.equal(drive.mock.callCount(), 1);
        const fileSwitcher = view
          .root()
          .findAllByType(Tabs)
          .find(item => item.props.ariaLabel === "תצוגת קבצים");
        assert.equal(fileSwitcher, undefined);
        const approval = view
          .root()
          .findAllByType("section")
          .find(
            node => node.props.role === "dialog" && node.props["aria-label"] === "אישור תוכניות",
          );
        assert.equal(Boolean(approval), canDraw);
        if (approval) {
          const finish = approval
            .findAllByType("button")
            .find(node => node.props.children === "סיום");
          await act(() => finish!.props.onClick());
          assert.equal(view.router.state.location.search, "?tab=files&filter=open");
          assert.equal(drive.mock.callCount(), 1);
        }
      } finally {
        await view.close();
        reviews.mock.restore();
        drive.mock.restore();
      }
    });
});

test("project plans card lists drawing versions and opens the review popup", async () => {
  const drawing = (id: string, version: number, status: "returned" | "complete") => ({
    id,
    version,
    status,
    driveId: "d",
    checks: [],
    files: {},
    sends: [],
    review: null,
    fileHistory: [],
    driveDrift: null,
    driftAcks: [],
    execSnapshot: null,
    clientSnapshot: null,
    checklist: [],
    submitterId: "u",
    quotationId: null,
    driveVersion: "1",
    quotationVersion: null,
    fileName: `plan-${version}.pdf`,
    events: [
      {
        checks: [],
        note: "",
        status,
        recipient: "",
        actorId: "u",
        actorName: "דנה",
        at: "2026-12-01T10:00:00.000Z",
      },
    ],
  });
  mock.method(drawingService, "list", async () => [
    drawing("b", 2, "returned"),
    drawing("a", 1, "complete"),
  ]);
  const view = await renderAt(<ProjectPlansCard projectId="p1" />);
  try {
    await settle();
    const cards = view.root().findAllByType(Card);
    assert.equal(cards.length, 2);
    assert.match(String(cards[0].props.ariaLabel), /plan-2\.pdf/);
    await act(async () => cards[0].props.onClick());
    assert.ok(view.root().findAllByType(EngineeringDrawingReview).length === 1);
  } finally {
    await view.close();
    mock.restoreAll();
  }
});

test("project plans card shows the empty state", async () => {
  mock.method(drawingService, "list", async () => []);
  const view = await renderAt(<ProjectPlansCard projectId="p1" />);
  try {
    await settle();
    assert.equal(view.root().findAllByType(Card).length, 0);
    assert.ok(
      JSON.stringify(
        view
          .root()
          .findAllByType("span")
          .map(n => n.children),
      ).includes("טרם הוגשו תוכניות"),
    );
  } finally {
    await view.close();
    mock.restoreAll();
  }
});

test("plan upload lists PDFs from the PDF folder and submits without an order", async () => {
  setSession({
    accessToken: "plan-upload-test",
    user: {
      id: "engineer",
      email: "",
      phone: "",
      lastName: "",
      firstName: "",
      employeeNumber: "",
      deletedAt: null,
      role: USER_ROLES.SECRETARY,
      assignedRoles: [USER_ROLES.SECRETARY],
      permissions: [PERMISSIONS.EXECUTION_PLANS_SUBMIT],
    },
  });
  mock.method(drawingService, "list", async () => []);
  const submit = mock.method(drawingService, "submit", async () => {
    throw new Error("stop");
  });
  const drive = mock.method(
    projectActivityService,
    "getDriveContents",
    async (_projectId: string, folderId: string | null) =>
      folderId === null
        ? {
            folderId: "root",
            files: [{ id: "root-pdf", name: "elsewhere.pdf" }],
            folders: [
              { id: "dwg", name: "DWG", fileCount: 0, contentStatus: "ready" },
              { id: "pdf", name: "PDF", fileCount: 2, contentStatus: "ready" },
            ],
          }
        : {
            folderId,
            folders: [],
            files: [
              { id: "plan", name: "plan.pdf" },
              { id: "zip", name: "plans.zip" },
            ],
          },
  );
  const view = await renderAt(<ProjectPlanUploadButton projectId="p1" />);
  try {
    await settle();
    const upload = view
      .root()
      .findAllByType(Button)
      .find(node => node.props.text === "העלאת תכנית");
    assert.ok(upload);
    assert.equal(upload.props.disabled, false);
    await act(async () => upload.props.onClick());
    await settle();
    await settle();
    assert.deepEqual(
      drive.mock.calls.map(call => call.arguments[1]),
      [null, "pdf"],
    );
    const select = view.root().findAllByType(SelectField)[0];
    assert.deepEqual(
      select.props.items.map((item: { value: string }) => item.value),
      ["", "plan"],
    );
    assert.equal(view.root().findAll(node => node.props.ariaLabel === "הזמנה מקושרת").length, 0);
    await act(async () => select.props.onChange({ target: { value: "plan" } }));
    const send = view
      .root()
      .findAllByType(Button)
      .find(node => node.props.text === "הגשת תוכנית לאישור מנהל");
    await act(async () => send?.props.onClick());
    await settle();
    assert.deepEqual(submit.mock.calls[0].arguments, [
      "p1",
      { driveFileId: "plan", previousVersion: 0 },
    ]);
  } finally {
    await view.close();
    mock.restoreAll();
    setSession(null);
  }
});
