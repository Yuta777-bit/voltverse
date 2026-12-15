import { initializeApp } from "firebase/app";
import {
  getAuth,
  browserLocalPersistence,
  setPersistence,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  reauthenticateWithPopup,
  deleteUser,
} from "firebase/auth";

import { del } from "idb-keyval";
import { useLab } from "./store";
import { session, authMessage } from "./session";
import { config, sameOriginAuth } from "./firebase";
import { reconcile } from "./sync";
const app = initializeApp(config);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const status = (message: string) => session.setState({ message });
let stop = () => {};
export async function start() {
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && sessionStorage.getItem(redirectKey))
      location.reload();
  });
  const returning = sessionStorage.getItem(redirectKey);
  sessionStorage.removeItem(redirectKey);
  if (returning) {
    const loading = document.createElement("p");
    loading.setAttribute("role", "status");
    loading.textContent = "Finishing Google sign-in...";
    document.getElementById("root")?.replaceChildren(loading);
  }
  try {
    const result = await getRedirectResult(auth);
    if (returning && !result && !auth.currentUser)
      status(
        "Sign-in did not finish. Retry in the same browser with site storage enabled.",
      );
  } catch (error) {
    status(authMessage(error));
  }
  await auth.authStateReady();
  await setPersistence(auth, browserLocalPersistence);
  const user = auth.currentUser;
  const firestore = user ? await import("./database") : null;
  const key = user ? "voltverse-account-" + user.uid : "voltverse-v1";
  useLab.persist.setOptions({ name: key });
  await useLab.persist.rehydrate();
  onAuthStateChanged(auth, (next) => {
    if (next?.uid !== user?.uid) {
      stop();
      location.reload();
    }
  });
  if (!user || !firestore) return;
  session.setState({ name: user.email || "Google student" });
  const { getFirestore, onSnapshot, runTransaction, doc } = firestore;
  const db = getFirestore(app),
    ref = doc(db, "progress", user.uid);
  const initial = useLab.getState();
  if (initial.saved.some((s) => !s.saveId))
    initial.patch({
      saved: initial.saved.map((s) => ({
        ...s,
        saveId: s.saveId || crypto.randomUUID(),
      })),
    });
  let remote: Record<string, unknown> | undefined;
  let ready = false,
    observed = false,
    pending = false,
    applying = false,
    stopped = false;
  status("Local copy - waiting for server");
  function failed() {
    status(
      "Progress is local. Check connection, save size and Firebase rules, then reload.",
    );
  }
  async function sync() {
    if (
      stopped ||
      pending ||
      applying ||
      !ready ||
      auth.currentUser?.uid !== user?.uid
    )
      return;
    try {
      const local = useLab.getState();
      const result = reconcile(local, remote);
      if (!result.dirty) {
        applying = true;
        try {
          local.patch({
            done: result.data.done,
            saved: result.saved,
            syncedIds: result.syncedIds,
          });
        } finally {
          applying = false;
        }
        status("Progress synced");
        return;
      }
      pending = true;
      status("Sync pending");
      const previous = remote;
      const committed = await runTransaction(db, async (tx) => {
        const snap = await tx.get(ref);
        if (stopped || (observed && !snap.exists()))
          throw Error("Profile removed");
        const { data } = reconcile(local, snap.data());
        tx.set(ref, data);
        return data;
      });
      if (stopped) return;
      // Preserve edits made while the transaction was in flight.
      if (remote === previous) remote = committed;
      const current = useLab.getState();
      const merged = reconcile(
        { ...current, syncedIds: local.saved.map((s) => s.saveId!) },
        committed,
      );
      applying = true;
      try {
        current.patch({
          done: merged.data.done,
          saved: merged.saved,
          syncedIds: merged.syncedIds,
        });
      } finally {
        applying = false;
      }
      pending = false;
      void sync();
    } catch {
      pending = false;
      if (!stopped) failed();
    }
  }
  const unsubscribe = onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      if (snapshot.metadata.fromCache) {
        ready = false;
        status("Local copy - waiting for server");
        return;
      }
      if (observed && !snapshot.exists()) {
        stop();
        void del(key).then(() => signOut(auth));
        return;
      }
      observed = snapshot.exists();
      remote = snapshot.data();
      ready = true;
      void sync();
    },
    () => {
      ready = false;
      failed();
    },
  );
  const unwatch = useLab.subscribe((s, old) => {
    if (s.done !== old.done || s.saved !== old.saved) void sync();
  });
  stop = () => {
    stopped = true;
    unsubscribe();
    unwatch();
  };
}
const redirectKey = "voltverse-google-return";
export async function redirect() {
  if (!sameOriginAuth) throw { code: "auth/popup-blocked" };
  status("Opening Google in this tab...");
  sessionStorage.setItem(redirectKey, "1");
  try {
    await signInWithRedirect(auth, provider);
  } catch (error) {
    sessionStorage.removeItem(redirectKey);
    throw error;
  }
}
export function login() {
  if (
    sameOriginAuth &&
    (matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone)
  )
    return redirect();
  return signInWithPopup(auth, provider).catch((error) => {
    if (
      sameOriginAuth &&
      [
        "auth/popup-blocked",
        "auth/operation-not-supported-in-this-environment",
      ].includes(error.code)
    )
      return redirect();
    throw error;
  });
}
export async function logout() {
  await signOut(auth);
}
export async function remove() {
  const user = auth.currentUser;
  if (!user || !navigator.onLine) throw Error("Sign in online first.");
  await reauthenticateWithPopup(user, provider);
  stop();
  try {
    const { getFirestore, deleteDoc, doc } = await import("./database");
    await deleteDoc(doc(getFirestore(app), "progress", user.uid));
    await del("voltverse-account-" + user.uid);
    await deleteUser(user);
  } catch {
    throw Error(
      "Deletion may be incomplete. Reload and retry with the same Google account.",
    );
  }
}
