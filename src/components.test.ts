import assert from "node:assert/strict";
import test from "node:test";
import { template } from "./missions.ts";
import { solve, part } from "./solver.ts";
test("led forward, reverse and AC rejection", () => {
  const b = template(1);
  b.parts.push(part("LED", 300, 100, "D"));
  b.wires.splice(1, 1, ["V1a", "Da"], ["Db", "R1a"]);
  assert.ok(Math.abs(solve(b)[2].amp - 0.1) < 1e-9);
  b.parts[0].v = -12;
  assert.equal(Math.abs(solve(b)[2].amp), 0);
  b.parts[0].k = "AC";
  assert.throws(() => solve(b), /DC only/);
});
test("AC transformer 2 to 1 ratio", () => {
  const b = template(1);
  b.parts[0].k = "AC";
  b.parts.push(part("Transformer", 300, 100, "T"));
  b.wires = [
    ["Ga", "V1b"],
    ["V1a", "Ta"],
    ["Tb", "Ga"],
    ["Tc", "R1a"],
    ["Td", "R1b"],
    ["R1b", "Ga"],
  ];
  const [s, r, pri, sec] = solve(b);
  assert.equal(r.volt, 6);
  assert.equal(s.amp, 0.03);
  assert.equal(sec.amp, 0.06);
  assert.equal(pri.power + sec.power, 0);
});
