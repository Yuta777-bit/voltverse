import test from "node:test";
import assert from "node:assert/strict";
import { sameNets, example } from "./learning.ts";
import { template } from "./missions.ts";
test("accept alternate junction wiring, reject extra short", () => {
  const a = template(2),
    b = template(2);
  b.wires[3] = ["R1a", "R2a"];
  assert.ok(sameNets(a, b));
  b.wires.push(["V1a", "V1b"]);
  assert.ok(!sameNets(a, b));
});
test("all examples have a finite result", () => {
  for (let i = 1; i <= 25; i++)
    assert.doesNotMatch(example(i), /undefined|NaN|—/);
});
