import test from "node:test";
import assert from "node:assert/strict";
import { solve, part } from "./solver.ts";
import { template, interactive, task } from "./missions.ts";
function near(x: number, y: number) {
  assert.ok(Math.abs(x - y) < 1e-8, x + " vs " + y);
}
for (const [i, expected] of [
  0.12,
  0.18,
  12,
  220,
  8,
  0.12,
  0.18,
  8 / (300 + 200 / 3),
  8 / (300 + 200 / 3),
  0.32,
].entries())
  test("DC " + (i + 1), () =>
    near(task(i + 1, solve(template(i + 1)))[1], expected),
  );
for (let i = 1; i <= 15; i++)
  if (interactive(i))
    test("power balance " + i, () =>
      near(
        solve(template(i)).reduce((s, r) => s + r.power, 0),
        0,
      ),
    );
test("balance bridge", () => {
  const b = template(11);
  b.parts[5].v = 100;
  near(solve(b)[5].amp, 0);
});
test("series resonance", () => {
  const b = template(14);
  b.hz = 1 / (2 * Math.PI * 0.001);
  near(solve(b)[0].amp, 0.12);
});
test("RL", () =>
  near(solve(template(15))[0].pf!, 100 / Math.hypot(100, 10 * Math.PI)));
test("faults", () => {
  const b = template(1);
  b.wires.pop();
  assert.throws(() => solve(b), /loose/);
  b.wires.push(["R1b", "V1b"], ["V1a", "V1b"]);
  assert.throws(() => solve(b), /Short/);
  b.wires.pop();
  b.parts.push(part("DC", 0, 0, "D"));
  b.wires.push(["Da", "V1a"], ["Db", "V1b"]);
  assert.throws(() => solve(b), /conflicting/);
  b.parts[3].k = "Switch";
  b.parts[3].v = 0;
  near(solve(b)[2].amp, 0);
  b.parts[3].k = "Voltmeter";
  near(solve(b)[2].volt, 12);
  b.wires[0] = ["Ga", "Ga"];
  assert.throws(() => solve(b), /Floating/);
});
