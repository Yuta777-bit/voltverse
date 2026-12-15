import { create } from "zustand";
import { useLab } from "./store";
import { enabled } from "./firebase";
export let cloud: typeof import("./cloud");
export function authMessage(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (error instanceof DOMException && error.name === "SecurityError")
    return "Allow site storage to sign in.";
  switch (code) {
    case "auth/popup-blocked":
      return "The browser blocked Google sign-in. Allow pop-ups for this site and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
    case "auth/redirect-cancelled-by-user":
      return "Sign-in cancelled. You can try again or continue as a guest.";
    case "auth/unauthorized-domain":
      return "This hostname is missing from Firebase Authentication's authorized domains.";
    case "auth/internal-error":
      return "Google's sign-in helper could not load. Try signing in without a pop-up or open the site in your main browser.";
    case "auth/network-request-failed":
      return "Google could not be reached. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Google sign-in is disabled for this Firebase project.";
    case "auth/web-storage-unsupported":
    case "auth/missing-initial-state":
      return "Allow site storage and open VoltVerse in Safari or Chrome to sign in.";
    default:
      return (
        "Google sign-in failed. Try again in your main browser." +
        (code ? " (" + code + ")" : "")
      );
  }
}
export const session = create(() => ({
  name: "",
  message: "",
  available: enabled,
}));
export async function initialize() {
  if (enabled) {
    try {
      cloud = await import("./cloud");
      await cloud.start();
      return;
    } catch (error) {
      session.setState({
        message: authMessage(error) + " Using guest mode.",
        available: false,
      });
    }
  }
  useLab.persist.setOptions({ name: "voltverse-v1" });
  await useLab.persist.rehydrate();
}
