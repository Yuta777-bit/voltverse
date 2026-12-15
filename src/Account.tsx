import { del } from "idb-keyval";
import { useState } from "react";
import { session } from "./session";

export function Account({ deletion = false }: { deletion?: boolean }) {
  const { name, message, available } = session();
  const [busy, set] = useState(false);
  async function act(action: "login" | "logout" | "remove") {
    if (
      action === "remove" &&
      !confirm(
        "Permanently delete your VoltVerse account, synced progress and this profile’s local circuits?",
      )
    )
      return;
    set(true);
    try {
      await (await import("./cloud"))[action]();
    } catch (e) {
      session.setState({
        message:
          action === "remove"
            ? "Deletion cancelled or incomplete. Reload and retry online with the same account."
            : "Account action failed. Allow pop-ups and check your connection. " +
              (e as { code?: string }).code,
      });
    } finally {
      set(false);
    }
  }
  return (
    <section className="panel account">
      <h3>{name || "Guest profile"}</h3>
      <p>
        {name
          ? "Only mission completions sync. Circuits stay on this device."
          : "Guest mode saves progress on this device. Signing in opens a separate profile."}
      </p>
      <div className="row wrap">
        {available && !name && (
          <button disabled={busy} onClick={() => act("login")}>
            Sign in with Google
          </button>
        )}
        {name ? (
          <button disabled={busy} onClick={() => act("logout")}>
            Sign out to guest
          </button>
        ) : (
          <button onClick={() => location.assign("/")}>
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
