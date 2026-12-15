import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 880 },
  });
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e);
  });
  await page.goto(process.env.VOLTVERSE_URL || "http://localhost:4173/");
  await page.waitForSelector(".hero");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: "dashboard.png" });
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  await click("Start Experiment");
  await page.locator("svg.canvas circle").nth(4).click();
  await page.locator("svg.canvas circle").nth(1).click();
  await click("Run simulation");
  await page.waitForSelector("table");
  await page.screenshot({ path: "lab.png", fullPage: true });
  const pdf = await page.pdf({ format: "A4" });
  assert.ok(pdf.length > 5000);
  await page.locator("form input").fill("0.12");
  await click("Check answer");
  await page.getByText(/Mission complete/).waitFor();
  page.once("dialog", (d) => d.accept("Test save"));
  await click("Save");
  await page.waitForTimeout(400);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.context().setOffline(true);
  await page.reload();
  await click("Saved Experiments");
  await click("Test save");
  await click("Run simulation");
  await page.waitForSelector("table");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  console.log(
    "mobile lab width",
    await page.evaluate(() => document.documentElement.scrollWidth),
  );
  await page.locator(".mobile").click();
  await click("Dashboard");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "mobile.png" });
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  await page.setViewportSize({ width: 1366, height: 850 });
  for (let n = 1; n <= 25; n++) {
    await click("Experiments");
    await page
      .locator(".mission")
      .nth(n - 1)
      .click();
    if (n <= 11 || n === 14 || n === 15) {
      const pins = page.locator('.canvas circle[fill="#5be9b9"]');
      await pins.nth(1).click();
      await pins.first().click();
      await click("Run simulation");
      await page.locator(".scroll table").waitFor();
    } else await page.locator(".book table").waitFor();
  }
  assert.equal(errors.length, 0);
  console.log("Browser smoke passed");
} finally {
  await browser.close();
}
