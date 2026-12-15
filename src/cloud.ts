import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  reauthenticateWithPopup,
  deleteUser,
} from "firebase/auth";

import { del } from "idb-keyval";
import { useLab } from "./store";
import { session, config } from "./session";
import { mergeProgress } from "./progress";
const app = initializeApp(config);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const status = (message: string) => session.setState({ message });
let stop = () => {};
export async function start() {
  await auth.authStateReady();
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
  const { getFirestore, onSnapshot, arrayUnion, doc, setDoc } = firestore;
  const ref = doc(getFirestore(app), "progress", user.uid);
  let latest: number[] = [];
  let observed = false,
    failed = false,
    pending = false;
  function push() {
    if (failed || pending || auth.currentUser?.uid !== user?.uid) return;
    const add = useLab.getState().done.filter((id) => !latest.includes(id));
    if (!add.length) return;
    pending = true;
    status("Sync pending");
    void setDoc(ref, { done: arrayUnion(...add) }, { merge: true })
      .then(() => {
        pending = false;
        push();
      })
      .catch(() => {
        failed = true;
        status(
          "Sync failed. Progress is local. Check connection and access rules, then reload.",
        );
      });
  }
  const unsubscribe = onSnapshot(
    ref,
    { includeMetadataChanges: true },
    (snapshot) => {
      if (observed && !snapshot.exists() && !snapshot.metadata.fromCache) {
        stop();
        void del(key).then(() => signOut(auth));
        return;
      }
      if (
        snapshot.exists() &&
        !snapshot.metadata.fromCache &&
        !snapshot.metadata.hasPendingWrites
      )
        observed = true;
      latest = mergeProgress([], snapshot.data()?.done);
      const { done, patch } = useLab.getState();
      const merged = mergeProgress(done, latest);
      if (merged.length !== done.length) patch({ done: merged });
      else push();
      if (merged.length === latest.length)
        status(
          snapshot.metadata.hasPendingWrites || snapshot.metadata.fromCache
            ? "Local copy · waiting for server"
            : "Progress synced",
        );
    },
    () => status("Progress is local. Check Firebase access and reload."),
  );
  const unwatch = useLab.subscribe((s, old) => {
    if (s.done !== old.done) push();
  });
  stop = () => {
    unsubscribe();
    unwatch();
  };
}
export async function login() {
  await signInWithPopup(auth, provider);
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
