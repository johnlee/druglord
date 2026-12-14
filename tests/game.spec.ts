import { newGame, incident, type Game } from "../src/engine";
import { test, expect, type Page } from "@playwright/test";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
async function start(page: Page) {
  page.on("dialog", (d) => d.accept());
  await page.goto("/");
  await button(page, "New game").click();
  await expect(page.getByText(/Classic|Hardcore|Sandbox|Victory goals/)).toHaveCount(0);
  await page.getByPlaceholder("Random").fill("qa");
  await button(page, "Begin career").click();
  await expect(button(page, "Next day")).toBeVisible();
}
async function resolve(page: Page) {
  if (await page.locator("dialog").count()) await page.locator("dialog button:enabled").last().click();
}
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
  await button(page, "Career").click();
  await expect(button(page, "Retire in Luxury")).toHaveCount(0);
});
for (const width of [360, 390, 768, 844, 1440])
  test("layout " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: width === 844 ? 390 : width === 768 ? 1024 : 850 });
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
    await shot("Dashboard");
    for (const name of [
      "Market",
      "Travel",
      "Organization",
      "Assets",
      "Career",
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
test("malformed file handling", async ({ page }) => {
  await page.goto("/");
  await button(page, "New game").click();

  await button(page, "Begin career").click();
  await button(page, "Settings").click();
  await expect(button(page, "Export JSON")).toHaveCount(1);
  await expect(button(page, "Save to Slot 1")).toHaveCount(1);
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
  expect(cached).toBe(60);
});

async function restore(page: Page, game: Game) {
  await page.goto("/");
  await button(page, "Load game").click();
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "career.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ game })),
    });
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
}
test("offline mid-encounter restore and one-day release", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  const g = newGame("offline");
  g.encounter = incident(g, "police");
  g.rng = 12345;
  await restore(page, g);
  await page.getByRole("button", { name: /Take a chance/ }).click();
  await expect(page.getByText(/Round 2/)).toBeVisible();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  const state = () =>
    page.evaluate(() =>
      (window as unknown as { render_game_to_text: () => string }).render_game_to_text(),
    );
  const before = await state();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(page.getByText(/Round 2/)).toBeVisible();
  expect(await state()).toEqual(before);
  await page.waitForTimeout(450);
  await page.screenshot({ path: "output/390Encounter.jpg" });
  await page.getByRole("button", { name: /Accept penalty/ }).click();
  await button(page, "Close report").click();
  await expect(page.getByRole("heading", { name: "In prison" })).toBeVisible();
  await page.screenshot({ path: "output/390Prison.jpg" });
  await button(page, "Next day").dblclick();
  await expect(page.getByText("Day 2", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "New York" })).toBeVisible();
});
test("Legendary continuation, cancelled retirement, archive and new game", async ({ page }) => {
  const g = newGame("retirement");
  g.day = 249;
  g.prison = 1;
  await restore(page, g);
  await button(page, "Next day").click();
  await expect(page.getByRole("dialog")).toContainText("Legendary");
  await button(page, "Continue Empire").click();
  await button(page, "Career").click();
  page.once("dialog", (d) => d.dismiss());
  await button(page, "Retire in Luxury").click();
  await expect(button(page, "Next day")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await button(page, "Retire in Luxury").click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "output/retirement.jpg" });
  await button(page, "View retrospective").click();
  await expect(page.getByRole("heading", { name: "Retrospective" })).toBeVisible();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await start(page);
  await button(page, "Main menu").click();
  await button(page, "Hall of Fame").click();
  await expect(button(page, "View retrospective")).toHaveCount(1);
  await button(page, "View retrospective").click();
  await expect(page.getByText("Legendary", { exact: true })).toBeVisible();
});
test("death is permanent and archived once", async ({ page }) => {
  const g = newGame("death");
  g.health = 1;
  g.cooldown = 2;
  g.encounter = incident(g, "gang");
  g.rng = 12345;
  await restore(page, g);
  await page.getByRole("button", { name: /Take a chance/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Died");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Hall of Fame").click();
  await button(page, "View retrospective").click();
  await expect(page.getByText(/First Gang encounter/)).toBeVisible();
});
test("promotion and organization controls", async ({ page }) => {
  const g = newGame("promotion");
  g.xp = 40;
  await restore(page, g);
  await button(page, "Market").click();
  await page.locator(".sideTrade .gold").click();
  await button(page, "Organization").first().click();
  await page
    .getByRole("button", { name: /Hire ·/ })
    .first()
    .click();
  await page.getByRole("button", { name: /Upgrade ·/ }).click();
  await expect(page.getByText(/1 active · 1\/3 employed/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Pistol/ })).toBeVisible();
});
