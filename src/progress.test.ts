import test from "node:test";
import assert from "node:assert/strict";
import { mergeProgress } from "./progress.ts";
test("concurrent progress preserves both devices and awards XP once", () =>
  assert.deepEqual(mergeProgress([1, 2], [2, 3, 3]), [1, 2, 3]));
test("malformed remote progress cannot create a mission", () =>
  assert.deepEqual(mergeProgress([2], [null, 26, 0, 1.2, "3", 25]), [2, 25]));
