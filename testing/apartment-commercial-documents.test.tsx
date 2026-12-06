import { test, after } from "node:test";
import assert from "node:assert/strict";
import { act, create } from "react-test-renderer";
import { installDomEventTargets } from "./dom-event-targets.utility";
import ApartmentCommercialCell from "../src/pages/project/components/building/columns/cells/ApartmentCommercialCell";

Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
after(installDomEventTargets());

const CHIP = { label: "טיוטה", caption: "Q-1", dotColor: "#999" };
const FILES = [
  { label: "Q-1 · גרסה 2", url: "https://drive.google.com/open?id=b" },
  { label: "Q-1 · גרסה 1", url: "https://drive.google.com/open?id=a" },
];

const render = (documents: typeof FILES) => {
  let renderer: ReturnType<typeof create> | null = null;
  act(() => {
    renderer = create(<ApartmentCommercialCell chip={CHIP} documents={documents} />);
  });
  if (!renderer) throw new Error("Renderer was not created");
  return renderer as ReturnType<typeof create>;
};

const links = (renderer: ReturnType<typeof create>) =>
  renderer.root.findAll(node => node.type === "a");

test("a chip without Drive files is not a link", () => {
  assert.equal(links(render([])).length, 0);
});

test("a single Drive file turns the chip into a link that opens it", () => {
  const [anchor, ...rest] = links(render(FILES.slice(0, 1)));
  assert.equal(rest.length, 0);
  assert.equal(anchor?.props.href, FILES[0]?.url);
  assert.equal(anchor?.props.target, "_blank");
  assert.match(anchor?.props.rel, /noopener/);
});

test("several Drive files open the newest and list the others in a tooltip", () => {
  const renderer = render(FILES);
  const [anchor] = links(renderer);
  assert.equal(anchor?.props.href, FILES[0]?.url);
  assert.equal(renderer.root.findAll(node => node.props.title !== undefined).length > 0, true);
});
