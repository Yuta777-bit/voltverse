import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  runTransaction,
  setLogLevel,
} from "firebase/firestore";
import { reconcile } from "./src/sync.ts";
setLogLevel("silent");
const env = await initializeTestEnvironment({
  projectId: "demo-voltverse",
  firestore: { rules: readFileSync("firestore.rules", "utf8") },
});
after(() => env.cleanup());
const user = (uid, provider = "google.com") =>
  env
    .authenticatedContext(uid, { firebase: { sign_in_provider: provider } })
    .firestore();
const db = user("student");
const profile = (client) => doc(client, "progress", "student");
const ref = profile(db);
const state = (n, saved = []) => ({
  done: Array.from({ length: n }, (_, i) => i + 1),
  saved,
  syncedIds: [],
});
const data = (n) => reconcile(state(n)).data;
test("first login transaction creates a profile and repeat login needs no write", async () => {
  await assertSucceeds(
    runTransaction(db, async (tx) => {
      const result = reconcile(state(0), (await tx.get(ref)).data());
      assert.equal(result.dirty, true);
      tx.set(ref, result.data);
    }),
  );
  const snapshot = await assertSucceeds(getDoc(ref));
  assert.deepEqual(snapshot.data(), data(0));
  assert.equal(reconcile(state(0), snapshot.data()).dirty, false);
});
test("deny guests, other students and non-Google sessions", async () => {
  for (const client of [
    env.unauthenticatedContext().firestore(),
    user("other"),
    user("student", "password"),
  ]) {
    const target = profile(client);
    await assertFails(getDoc(target));
    await assertFails(setDoc(target, data(1)));
    await assertFails(deleteDoc(target));
    await assertFails(setDoc(doc(client, "progress", "unused"), data(0)));
  }
  await assertFails(getDocs(collection(db, "progress")));
  await assertFails(setDoc(doc(db, "users", "student"), data(0)));
});
test("reject malformed or inconsistent profile fields", async () => {
  for (const patch of [
    { admin: true },
    { xp: 1000 },
    { xp: "0" },
    { done: "1" },
    { level: "Advanced" },
    { achievements: [true] },
    { saved: [] },
    { saved: "invalid" },
    { done: [26], xp: 100 },
    { done: [1, 1], xp: 200, achievements: data(1).achievements },
    { done: ["1"], xp: 100 },
  ]) {
    await assertFails(setDoc(ref, { ...data(0), ...patch }));
  }
  await assertFails(setDoc(ref, { done: [] }));
});
test("all level and badge transitions, saved circuit, rollback denial and owner deletion", async () => {
  for (let n = 1; n <= 25; n++) await assertSucceeds(setDoc(ref, data(n)));
  const save = {
    saveId: "a",
    name: "Ohm",
    id: 1,
    challenge: false,
    board: { hz: 50, parts: [], wires: [] },
  };
  await assertSucceeds(setDoc(ref, reconcile(state(25, [save])).data));
  assert.deepEqual(reconcile(state(0), (await getDoc(ref)).data()).saved, [
    save,
  ]);
  await assertFails(setDoc(ref, data(24)));
  await assertSucceeds(deleteDoc(ref));
});
