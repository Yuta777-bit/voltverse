import { create } from "zustand";
import { useLab } from "./store";
export const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
export const enabled = Object.values(config).every(Boolean);
export const session = create(() => ({
  name: "",
  message: "",
  available: enabled,
}));
export async function initialize() {
  if (enabled) {
    try {
      await (await import("./cloud")).start();
      return;
    } catch {
      session.setState({
        message: "Google login unavailable. Using guest mode.",
        available: false,
      });
    }
  }
  useLab.persist.setOptions({ name: "voltverse-v1" });
  await useLab.persist.rehydrate();
}
