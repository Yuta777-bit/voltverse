import { chromium } from "playwright";
import assert from "node:assert/strict";
const url = new URL(process.env.VOLTVERSE_URL || "http://localhost:4173/");
if (url.hostname !== "localhost") assert.equal(url.protocol, "https:");
const browser = await chromium.launchPersistentContext("", {
  channel: "msedge",
  headless: true,
  viewport: { width: 360, height: 800 },
  isMobile: true,
  hasTouch: true,
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.enable");
  await page.goto(url.href);
  await page.locator(".hero").waitFor();
  await page.waitForFunction(async () =>
    Boolean((await navigator.serviceWorker.getRegistration())?.active),
  );
  const result = await cdp.send("Page.getInstallabilityErrors");
  console.log("Browser installability diagnostics", result);
  assert.deepEqual(result.installabilityErrors, []);
  const get = async (path) => {
    const r = await page.request.get(new URL(path, url).href);
    assert.equal(r.status(), 200, path);
    return r;
  };
  const manifest = await (await get("/manifest.webmanifest")).json();
  assert.equal(manifest.display, "standalone");
  for (const n of [192, 512])
    for (const purpose of ["any", "maskable"]) {
      const icon = manifest.icons.find(
        (i) => i.purpose === purpose && i.sizes === n + "x" + n,
      );
      const data = await (await get(icon.src)).body();
      assert.equal(data.readUInt32BE(16), n);
      assert.equal(data.readUInt32BE(20), n);
    }
  assert.ok((await (await get("/sitemap.xml")).text()).includes(url.origin));
  assert.equal(
    await page.locator("link[rel=canonical]").getAttribute("href"),
    url.href,
  );
  await page.locator(".splash").waitFor({ state: "hidden" });
  await page.getByText("Install VoltVerse App", { exact: true }).waitFor();
  for (const path of ["privacy", "terms", "account-deletion", "about"]) {
    await get("/" + path);
    await page.goto(new URL(path, url).href);
    await page.locator("h1").waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      360,
      path,
    );
  }
  await page.context().setOffline(true);
  await page.goto(new URL("/account-deletion", url).href);
  await page.getByText("Clear guest profile", { exact: true }).waitFor();
  await page.goto(url.href);
  await page.getByText("Start Experiment", { exact: true }).tap();
  await page.locator("svg.canvas").waitFor();
  assert.deepEqual(errors, []);
  console.log("Launch checks passed", url.origin);
} finally {
  await browser.close();
}
