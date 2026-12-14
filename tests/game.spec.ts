import { test, expect, type Page } from "@playwright/test";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
async function start(page: Page) {
  page.on("dialog", (d) => d.accept());
  await page.goto("/");
  await button(page, "New game").click();
  await page.getByPlaceholder("Random").fill("qa");
  await button(page, "Begin campaign").click();
  await expect(button(page, "Next day")).toBeVisible();
}
async function resolve(page: Page) {
  if (await page.locator("dialog").count()) await page.locator("dialog button:enabled").last().click();
}
test("campaign to deadline with trades and decisions", async ({ page }) => {
  await start(page);
  await button(page, "Market").click();
  let events = 0;
  for (let day = 1; day <= 30; day++) {
    if (day <= 5) await page.locator(".sideTrade .gold").click();
    await button(page, day === 30 ? "Finish" : "Next day").click();
    if (await page.locator("dialog").count()) events++;
    await resolve(page);
    if (day === 5) {
      await button(page, "Organization").click();
      await button(page, "Train").first().click();
      await button(page, "Overview").click();
      await expect(page.getByText("Dealer", { exact: true })).toBeVisible();
    }
  }
  expect(events).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: "Legacy report" })).toBeVisible();
});
test("travel, save slots, file recovery and offline reload", async ({ page, context }) => {
  await start(page);
  await button(page, "Travel").click();
  await page.getByLabel("Destination", { exact: true }).selectOption("5");
  await page.getByRole("button", { name: /Travel ·/ }).click();
  await resolve(page);
  await expect(page.getByRole("heading", { name: "Toronto" })).toBeVisible();
  await button(page, "Settings").click();
  await button(page, "Save to Slot 1").click();
  const file = page.waitForEvent("download");
  await button(page, "Export JSON").click();
  const path = await (await file).path();
  await button(page, "Next day").click();
  await resolve(page);
  await button(page, "Load").last().click();
  await button(page, "Settings").click();
  await page.locator("input[type=file]").setInputFiles(path);
  await expect(button(page, "Travel")).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const manifest = await (await page.request.get("/app.webmanifest")).json();
  expect(manifest.display).toBe("standalone");
  for (const icon of manifest.icons) expect((await page.request.get("/" + icon.src)).ok()).toBeTruthy();
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(page.getByRole("heading", { name: "Toronto" })).toBeVisible();
  await button(page, "Organization").click();
  await expect
    .poll(() => page.evaluate(() => Array.from(document.images).every((i) => i.naturalWidth > 0)))
    .toBe(true);
  await button(page, "Statistics").click();
  await button(page, "Retire").click();
  await expect(page.getByRole("heading", { name: "Legacy report" })).toBeVisible();
});
for (const width of [390, 768, 1440])
  test("layout " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: width === 768 ? 1024 : 850 });
    await page.goto("/");
    const shot = async (name: string) => {
      await page.waitForTimeout(300);
      await page.screenshot({ path: "output/" + width + name + ".jpg" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(
        width,
      );
    };
    await shot("Menu");
    await start(page);
    await shot("Overview");
    for (const name of [
      "Market",
      "Inventory",
      "World map",
      "Organization",
      "Banking",
      "Intelligence",
      "Statistics",
      "Encyclopedia",
      "Settings",
    ]) {
      if (!(await button(page, name).count())) await button(page, "More").click();
      await button(page, name).click();
      await shot(name);
    }
    expect(errors).toEqual([]);
  });
test("mobile purchases, inventory resale, discovery and offline continuation", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await start(page);
  await button(page, "Market").click();
  await page.getByRole("button", { name: /Buy 1 ·/ }).click();
  await button(page, "Inventory").click();
  await page.getByRole("button", { name: /Sell 1 ·/ }).click();
  await expect(page.getByText(/No matching goods/)).toBeVisible();
  await button(page, "More").click();
  await button(page, "Encyclopedia").click();
  await page.getByPlaceholder("Search substance or class").fill("Xylazine");
  await button(page, "Mark as read").click();
  await expect(page.getByText(/2 \/ 23 discovered/)).toBeVisible();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "More").click();
  await button(page, "Encyclopedia").click();
  await expect(page.getByText(/2 \/ 23 discovered/)).toBeVisible();
});
test("hardcore save limits and malformed file handling", async ({ page }) => {
  await page.goto("/");
  await button(page, "New game").click();
  await page.getByRole("button", { name: /Hardcore/ }).click();
  await button(page, "Begin campaign").click();
  await button(page, "Settings").click();
  await expect(button(page, "Export JSON")).toHaveCount(0);
  await expect(button(page, "Save to Slot 1")).toHaveCount(0);
  await page
    .locator("input[type=file]")
    .setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByRole("status")).toContainText("Invalid");
});
test("Chromium accepts the install manifest and caches the world", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  const cdp = await context.newCDPSession(page);
  await cdp.send("Page.enable");
  const result = await cdp.send("Page.getInstallabilityErrors");
  expect(result.installabilityErrors).toEqual([]);
  const cached = await page.evaluate(async () => {
    const all = await caches.keys();
    const requests = await (await caches.open(all[0])).keys();
    return requests.filter((req) => req.url.includes("/images/")).length;
  });
  expect(cached).toBe(52);
});
