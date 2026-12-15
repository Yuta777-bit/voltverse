import { useState, useEffect } from "react";
import { Download } from "lucide-react";
interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
let pending: InstallEvent | undefined;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  pending = e as InstallEvent;
});
function standalone() {
  return (
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}
export function Install() {
  const [installed, set] = useState(standalone),
    [help, show] = useState(false);
  useEffect(() => {
    const mark = () => {
      pending = undefined;
      set(true);
    };
    window.addEventListener("appinstalled", mark);
    return () => window.removeEventListener("appinstalled", mark);
  }, []);
  if (installed) return <p>VoltVerse installed</p>;
  const ios =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return (
    <div className="install">
      <button
        onClick={async () => {
          if (!pending) {
            show(!help);
            return;
          }
          const prompt = pending;
          pending = undefined;
          try {
            await prompt.prompt();
            show((await prompt.userChoice).outcome !== "accepted");
          } catch {
            show(true);
          }
        }}
      >
        <Download />
        Install VoltVerse App
      </button>
      {help && (
        <p role="status">
          {ios
            ? "In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if offered and tap Add."
            : /Android/i.test(navigator.userAgent)
              ? "In Chrome, open ⋮ and choose Install app or Add to Home screen, then Install."
              : "Open this site in Chrome or Edge. Use the install icon in the address bar or the browser’s Apps menu. On Mac, Safari also offers File → Add to Dock."}{" "}
          If missing, check whether the app is already installed or open the
          HTTPS site in a supported browser.
        </p>
      )}
    </div>
  );
}
