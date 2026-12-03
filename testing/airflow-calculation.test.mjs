import test from "node:test";
import assert from "node:assert/strict";
import { calculateAirflow } from "../src/pages/airflow/airflow-calculation.ts";

const inputs = {
  flow: "1480",
  speed: "700",
  width: "15",
  height: "",
  insulation: "5",
  type: "duct",
};

test("sizes a rectangular and circular duct with the prototype insulation allowance", () => {
  const result = calculateAirflow(inputs);
  assert.equal(result.size.grossWidth, 20);
  assert.equal(result.size.grossHeight, 136);
  assert.equal(result.diameter, 50);
  assert.equal(result.grossDiameter, 55);
  assert.ok(result.size.ratio > 4);
});

test("calculates velocity from dimensions and sizes grilles with their factor", () => {
  const existing = calculateAirflow({ ...inputs, width: "30", height: "65" });
  assert.equal(Math.round(existing.velocity), 703);
  assert.ok(Math.abs(existing.velocityDifference) < 1);

  const grille = calculateAirflow({ ...inputs, type: "dcl", width: "", height: "65" });
  assert.equal(grille.diameter, null);
  assert.equal(grille.size.grossWidth, 43);
  assert.equal(grille.size.grossHeight, 65);
});

test("rejects invalid measurements and nonfinite calculations", () => {
  for (const patch of [
    { flow: "" },
    { speed: "0" },
    { width: "-3" },
    { flow: "1e308", speed: "1" },
  ]) {
    assert.equal(calculateAirflow({ ...inputs, ...patch }), null);
  }
});
