import test from "node:test";
import assert from "node:assert/strict";
import { decodeSaved, reconcile } from "./sync.ts";

const save = (saveId: string) => ({
  saveId,
  name: "Circuit",
  id: 1,
  challenge: false,
  board: { parts: [], wires: [], hz: 50 },
});
test("sync upgrades mission-only profiles and derives rewards once", () => {
  const result = reconcile(
    { done: [1, 2], saved: [], syncedIds: [] },
    { done: [2, 3] },
  );
  assert.equal(result.dirty, true);
  assert.equal(result.data.xp, 300);
  assert.deepEqual(result.data.achievements, [
    true,
    true,
    false,
    false,
    false,
    false,
  ]);
});
test("offline edits retain concurrent saves and respect both devices' deletions", () => {
  const local = {
    done: [],
    saved: [save("new"), save("removed remotely")],
    syncedIds: ["removed remotely", "removed locally"],
  };
  const remote = {
    saved: JSON.stringify([save("other"), save("removed locally")]),
  };
  const result = reconcile(local, remote);
  assert.deepEqual(result.saved, [save("new"), save("other")]);
  assert.equal(reconcile(local, result.data).dirty, false);
});
test("malformed cloud circuits cannot replace local data", () => {
  assert.throws(() => decodeSaved("[{}]"));
  assert.throws(() => decodeSaved(JSON.stringify([save("a"), save("a")])));
});
