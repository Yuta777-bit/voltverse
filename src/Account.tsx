import { del } from "idb-keyval";
import { useState } from "react";
import { sameOriginAuth } from "./firebase";
import { session, cloud, authMessage } from "./session";

export function Account({ deletion = false }: { deletion?: boolean }) {
  const { name, message, available } = session();
  const [busy, set] = useState(false);
  async function act(action: "login" | "redirect" | "logout" | "remove") {
    if (
      action === "remove" &&
      !confirm(
        "Permanently delete your VoltVerse account, synced progress, saved experiments and this profile’s local circuits?",
      )
    )
      return;
    set(true);
    session.setState({
      message:
        action === "logout"
          ? "Signing out..."
          : action === "remove"
            ? "Verifying your account..."
            : "Opening Google...",
    });
    try {
      await cloud[action]();
    } catch (e) {
      session.setState({
        message:
          action === "remove"
            ? "Deletion cancelled or incomplete. Reload and retry online with the same account."
            : authMessage(e),
      });
    } finally {
      set(false);
    }
  }
  return (
    <section className="panel account" aria-busy={busy}>
      <h3>{name || "Guest profile"}</h3>
      <p>
        {name
          ? "Missions, XP, badges and saved experiments sync to your Google profile."
          : "Guest mode saves progress on this device. Signing in opens a separate profile."}
      </p>
      <div className="row wrap">
        {available && !name && (
          <button disabled={busy} onClick={() => act("login")}>
            Sign in with Google
          </button>
        )}
        {available && !name && sameOriginAuth && (
          <button disabled={busy} onClick={() => act("redirect")}>
            Sign in without a pop-up
          </button>
        )}
        {name ? (
          <button disabled={busy} onClick={() => act("logout")}>
            Sign out to guest
          </button>
        ) : (
          <button disabled={busy} onClick={() => location.assign("/")}>
            Continue as guest
          </button>
        )}
        {deletion &&
          (name ? (
            <button disabled={busy} onClick={() => act("remove")}>
              Delete VoltVerse account
            </button>
          ) : (
            <button
              onClick={async () => {
                if (
                  confirm("Delete local guest circuits, progress and settings?")
                ) {
                  await del("voltverse-v1");
                  location.assign("/");
                }
              }}
            >
              Clear guest profile
            </button>
          ))}
      </div>
      <p role="status">
        {message ||
          (!available ? "Google sync is not configured on this site." : "")}
      </p>
    </section>
  );
}
