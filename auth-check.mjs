import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const base = "https://voltverse-test.vercel.app";
try {
  for (const mode of ["blocked", "standalone", "return", "manual"]) {
    const page = await browser.newPage({
      serviceWorkers: "block",
      isMobile: mode === "standalone",
    });
    page.setDefaultTimeout(9000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.hostname === "identitytoolkit.googleapis.com")
        return route.fulfill({
          json: { authorizedDomains: [new URL(base).hostname] },
          headers: { "access-control-allow-origin": "*" },
        });
      if (url.origin !== base) return route.abort();
      if (url.pathname.startsWith("/__/auth/"))
        return route.fulfill({ contentType: "text/html", body: "Auth helper" });
      const response = await page.request.get(
        "http://localhost:4173" + url.pathname,
      );
      return route.fulfill({ response });
    });
    await page.addInitScript((mode) => {
      // Stub Google's iframe transport, keeping Firebase's popup and redirect code real.
      window.gapi = {
        iframes: {
          Iframe: class {},
          getContext: () => ({
            open: ({ url }, ready) => {
              if (new URL(url).origin !== location.origin)
                throw Error("cross-origin auth helper");
              return ready({
                restyle: async () => {},
                ping: async () => {},
                register: () => {},
              });
            },
          }),
        },
      };
      window.open = () => {
        sessionStorage.popup = navigator.userActivation.isActive
          ? "active"
          : "inactive";
        return null;
      };
      if (mode === "standalone")
        Object.defineProperty(navigator, "standalone", { value: true });
      if (mode === "return")
        sessionStorage.setItem("voltverse-google-return", "1");
    }, mode);
    await page.goto(base);
    if (mode === "return") {
      await page.getByText(/Sign-in did not finish/).waitFor();
      assert.equal(
        await page.evaluate(() =>
          sessionStorage.getItem("voltverse-google-return"),
        ),
        null,
      );
    } else {
      await page.getByText("Guest / Google login").click();
      await page
        .getByText(
          mode === "manual"
            ? "Sign in without a pop-up"
            : "Sign in with Google",
          { exact: true },
        )
        .click();
      try {
        await page.waitForURL(base + "/__/auth/handler**");
      } catch (e) {
        console.log(
          await page
            .locator("body")
            .innerText()
            .then((s) => s.slice(-350)),
          errors,
        );
        throw e;
      }
      assert.equal(
        new URL(page.url()).searchParams.get("authType"),
        "signInViaRedirect",
      );
      assert.equal(
        await page.evaluate(() => sessionStorage.popup),
        mode === "blocked" ? "active" : undefined,
      );
    }
    assert.deepEqual(errors, []);
    console.log(mode, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
