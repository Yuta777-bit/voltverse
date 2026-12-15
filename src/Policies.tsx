import { credit } from "./store";
export const pages: Record<string, [string, string[]]> = {
  "/privacy": [
    "Privacy Policy",
    [
      "Guest progress, preferences, saved circuits and notebook observations stay in this browser’s IndexedDB. A service worker caches the public application for offline use.",
      "Optional Google sign-in uses Firebase Authentication. Google and Firebase process your account identity, including your email and profile, and maintain a session on this device. VoltVerse saves completed missions, XP, achievements and saved experiments (including names, circuits and notebook observations) under your Firebase user ID in Cloud Firestore.",
      "Vercel hosts this site and may process IP addresses and request logs. VoltVerse does not add advertising or analytics trackers. Google and Vercel manage their own service and security logs.",
      "Account progress remains until deletion. Signing out keeps a separate local profile for later use. Clear site data to remove all local profiles and cached files. For cloud deletion use Account deletion below.",
    ],
  ],
  "/terms": [
    "Terms of Use",
    [
      "Use VoltVerse for personal learning. Keep your account secure and respect other users. Do not interfere with the service or attempt to access anyone else’s data.",
      "All experiments are virtual. Simplified models and results are for education only. Do not rely on them for physical installations, professional design or safety decisions.",
      "The lab is provided without a guarantee of uninterrupted access. Free service quotas can limit synchronization. Keep copies of important reports. Only use Google sign-in if eligible under the provider’s terms and with any required permission.",
    ],
  ],
  "/account-deletion": [
    "Account deletion",
    [
      "To delete an account, sign in with the same Google account while online. Select Delete VoltVerse account below, confirm and verify your Google identity. This removes the Firestore progress document, the VoltVerse Firebase login and this browser’s current account profile. It does not delete your Google account.",
      "Deletion cannot be undone. Close other sessions first and clear site data on your other devices to remove their offline copies. If interrupted, sign back in and retry. For guest data use Clear guest profile. Download reports before deleting.",
    ],
  ],
};
export function Policy({ path }: { path: string }) {
  const [title, paragraphs] = pages[path];
  return (
    <section className="panel">
      <h1>{title}</h1>
      {paragraphs.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <small>{credit}</small>
    </section>
  );
}
export function Footer() {
  return (
    <footer>
      <nav className="row wrap">
        {Object.entries(pages).map(([path, [title]]) => (
          <a key={path} href={path}>
            {title}
          </a>
        ))}
        <a href="/about">About the Creator</a>
      </nav>
      VOLTVERSE — THE VIRTUAL ENGINEERING LAB
      <br />
      {credit}
    </footer>
  );
}
