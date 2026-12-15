import test from "node:test";
import assert from "node:assert/strict";
import { models } from "./models.ts";
const results: Record<number, number> = {
  12: 7.5854467,
  13: 0.75854467,
  16: 22,
  17: 1000,
  18: 2,
  19: 100,
  20: 20,
  21: 34.641016,
  22: 1.4997968,
  23: 0.00010969,
  24: 0,
  25: 10,
};
for (const [id, m] of Object.entries(models))
  test("Model " + id, () => {
    const [x, a, b, c] = m.defaults;
    assert.ok(Math.abs(m.calc(x, a, b, c) - results[+id]) < 1e-6);
  });
