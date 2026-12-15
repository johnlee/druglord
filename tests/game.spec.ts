import { newGame, incident, step, setup, type Game } from "../src/engine";
import { test, expect, type Page } from "@playwright/test";
if (process.env.NATIVE_POINTER) test.use({ channel: "chrome", headless: false });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
const shooter = (page: Page) => page.getByRole("button", { name: /3D shooter/ });
const slider = (page: Page) => page.getByRole("button", { name: /Timing slider/ });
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
  await page.locator("dialog .gold").click();
  if (await page.locator("dialog.decision,dialog .decision").count()) {
    await page.locator(".battle-quick summary").first().click();
    await page.locator("dialog .decision:enabled").first().click();
    await button(page, "Continue").click();
  }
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
  await button(page, "Settings").click();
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
      await page.screenshot({ path: "output/market-qa/" + width + name + ".jpg" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBeLessThanOrEqual(
        width,
      );
    };
    await shot("Menu");
    await start(page);
    await expect(page.locator("h1")).toHaveText("New York");
    expect(
      await page.locator(".cover .vitals").evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    expect(
      await page.locator(".cover").evaluate(async (el) => {
        const img = new Image();
        img.src = getComputedStyle(el).backgroundImage.match(/url\("([^"]+)"/)?.[1] ?? "";
        await img.decode();
        return img.naturalWidth;
      }),
    ).toBeGreaterThan(100);
    await expect(button(page, "Dashboard")).toHaveCount(0);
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
  await button(page, "Buy Cocaine").click();
  await button(page, "Confirm buy").click();
  await button(page, "Held").click();
  await button(page, "Sell All Cocaine").click();
  await button(page, "Confirm sell").click();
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
    return requests.map((req) => new URL(req.url).pathname);
  });
  expect(cached.filter((path) => path.includes("/images/"))).toHaveLength(120);
  expect(cached).toContain("/images/lineup.webp");
  expect(cached).toContain("/audio/midnight-rush.mp3");
  expect(cached.filter((path) => path.endsWith(".glb")).length).toBeGreaterThanOrEqual(24);
  expect(cached.some((path) => path.startsWith("/assets/campaign-"))).toBe(true);
  expect(cached.some((path) => path.startsWith("/assets/render-") && path.endsWith(".js"))).toBe(true);
});

async function restore(page: Page, game: Game) {
  await page.goto("/");
  await button(page, "Load game").click();
  await page.locator("input[type=file]").setInputFiles({
    name: "career.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ game })),
  });
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
}
for (const width of [320, 1440, 844])
  test("New game starts on Normal at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 720 });
    await page.goto("/");
    await button(page, "New game").click();
    await expect(page.locator("button[aria-pressed]")).toHaveCount(0);
    await expect(page.getByText(/Start solo on Normal/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: "output/difficulty/" + width + ".jpg", fullPage: true });
    await button(page, "Begin career").click();
    await expect(button(page, "Next day")).toBeVisible();
    expect(await snapshot(page)).toMatchObject({ difficulty: "Normal", cash: 5000 });
  });
test("an imported Extreme career still resumes offline", async ({ page, context }) => {
  const g = newGame("before-menu-change", "Extreme");
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(button(page, "Next day")).toBeVisible();
  expect(await snapshot(page)).toMatchObject({
    id: g.id,
    difficulty: "Extreme",
    cash: g.cash,
    prices: g.prices,
  });
});
test("offline mid-encounter restore and one-day release", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  const g = newGame("offline");
  g.encounter = incident(g, "police");
  g.rng = 12345;
  await restore(page, g);
  await expect(page.locator(".battle-quick>summary")).toContainText("Accept penalty");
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
  await expect(page.locator(".battle-quick>summary")).toContainText("Accept penalty");
  expect(await state()).toEqual(before);
  await page.waitForTimeout(450);
  await page.screenshot({ path: "output/market-qa/390Encounter.jpg" });
  await page.locator(".battle-quick>summary").click();
  await page.getByRole("button", { name: /Accept penalty/ }).click();
  const result = page.locator("dialog.battle-result");
  await expect(result.locator("h2")).toHaveText("Arrested");
  await expect(result.locator("p")).toHaveText("You’ll spend 1 day in custody.");
  await expect(result).not.toContainText(/Incident report|Health|Heat|Rolled/);
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Continue game").click();
  await expect(result.locator("h2")).toHaveText("Arrested");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "output/battle-qa/result-phone.jpg" });
  await button(page, "Continue").click();
  await expect(page.getByRole("heading", { name: "In prison" })).toBeVisible();
  await page.screenshot({ path: "output/market-qa/390Prison.jpg" });
  await button(page, "Next day").click();
  await page.locator("dialog .gold").dblclick();
  await expect(page.getByText("Day 2", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "New York" })).toBeVisible();
});
test("Legendary continuation, cancelled retirement, archive and new game", async ({ page, context }) => {
  const g = newGame("retirement");
  g.day = 1001;
  g.prison = 1;
  await restore(page, g);
  await button(page, "Next day").click();
  await resolve(page);
  await expect(page.getByRole("dialog")).toContainText("Legendary");
  await page.screenshot({ path: "output/prompt07/legendary.png", animations: "disabled" });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Continue Empire").click();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Continue game").click();
  await expect(button(page, "Continue Empire")).toHaveCount(0);
  await button(page, "Career").click();
  await expect(page.locator(".legend-badge")).toContainText("Second Chance +5");
  await context.setOffline(false);
  page.once("dialog", (d) => d.dismiss());
  await button(page, "Retire in Luxury").click();
  await expect(button(page, "Next day")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await button(page, "Retire in Luxury").click();
  await page.waitForTimeout(450);
  await page.screenshot({ path: "output/market-qa/retirement.jpg" });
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
  await page.locator(".battle-quick>summary").click();
  await page.getByRole("button", { name: /Negotiate/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Died");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Hall of Fame").click();
  await button(page, "View retrospective").click();
  await expect(page.getByText(/First Gang encounter/)).toBeVisible();
});
test("the Market city list grays out higher ranks even offline and ignores cash", async ({
  page,
  context,
}) => {
  const g = newGame("market-rank");
  g.cash = 0;
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  const list = page.getByLabel("Market city");
  const toronto = list.locator('option[value="5"]');
  const la = list.locator('option[value="1"]');
  await expect(list.locator("option")).toHaveCount(40);
  await expect(list.locator('[data-locked="true"]')).toHaveCount(32);
  await expect(toronto).toHaveText("Toronto");
  await expect(toronto).toHaveCSS("color", "rgb(243, 243, 238)");
  await expect(la).toHaveText("Los Angeles · Requires Dealer");
  await expect(la).toHaveCSS("color", "rgb(147, 157, 163)");
  const rank = page.locator("#market-rank");
  await expect(rank).toHaveText("Required rank · Street Hustler");
  for (const width of [1440, 320, 844]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 810 });
    await list.click();
    await page.screenshot({ path: "output/market-rank/list-" + width + ".png", animations: "disabled" });
    await page.keyboard.press("Escape");
  }
  await list.focus();
  await page.keyboard.press("ArrowDown");
  await expect(list).toHaveValue("1");
  await expect(rank).toHaveText("Required rank · Dealer");
  await page.keyboard.press("ArrowDown");
  await expect(list).toHaveValue("2");
  await expect(rank).toHaveText("Required rank · Distributor");
  await page.keyboard.press("ArrowUp");
  await expect(list).toHaveValue("1");
  await expect(list).toBeFocused();
  await expect(page.locator("#remote")).toContainText("View only");
  await expect(button(page, "Max Buy Cocaine")).toBeDisabled();
  expect(await snapshot(page)).toMatchObject({ cash: 0, day: 1, city: 0, marketView: { city: 1 } });
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    await list.scrollIntoViewIfNeeded();
    await page.screenshot({ path: "output/market-rank/rank-" + width + ".png", animations: "disabled" });
  }
  await list.press("ArrowUp");
  await expect(list).toHaveValue("0");
  await expect(page.locator("#remote")).toHaveCount(0);
});
test("promotion and organization controls", async ({ page }) => {
  const g = newGame("promotion");
  g.xp = 194;
  await restore(page, g);
  await button(page, "Market").click();
  const locked = page.getByLabel("Market city").locator('[data-locked="true"]');
  await expect(locked).toHaveCount(32);
  await button(page, "Buy Cocaine").click();
  await button(page, "Confirm buy").click();
  await expect(locked).toHaveCount(24);
  await expect(page.getByLabel("Market city").locator('option[value="1"]')).toHaveText("Los Angeles");
  await button(page, "Organization").first().click();
  await page
    .getByRole("button", { name: /Hire ·/ })
    .first()
    .click();
  await page.getByRole("button", { name: /Upgrade ·/ }).click();
  await expect(page.getByText(/1 active · 1\/3 employed/)).toBeVisible();
  await expect(page.getByRole("heading", { name: /Tier 1/ })).toBeVisible();
});
test("full charts, sort, remote loans and offline event", async ({ page, context }) => {
  const g = newGame("views");
  g.cash = 50000;
  for (let i = 0; i < 37; i++) step(g, { type: "hospital" });
  await restore(page, g);
  await page.setViewportSize({ width: 1440, height: 1160 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "output/market-qa/reference.png" });
  await button(page, "Cocaine 30-day chart").click();
  await expect(page.locator(".quote-range")).toContainText("Typical here");
  await expect(page.locator(".quote-range")).toContainText("Game range");
  await page.getByLabel("Quote day").press("ArrowLeft");
  await expect(page.getByRole("dialog")).toContainText("Day 37");
  await page.keyboard.press("Escape");
  await button(page, "Sort by Buy price").click();
  const first = await page.locator(".item .num").first().innerText();
  await button(page, "Sort by Buy price").click();
  expect(await page.locator(".item .num").first().innerText()).not.toBe(first);
  await page.getByLabel("Market city").selectOption("5");
  await expect(button(page, "Max Buy Cocaine")).toBeDisabled();
  await page.locator(".stat").first().click();
  await button(page, "Borrow").click();
  await button(page, "Return to market").click();
  await expect(page.getByLabel("Market city")).toHaveValue("5");
  await button(page, "Travel to Toronto").click();
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue("5");
  await button(page, "Market").click();
  await button(page, "Return to local market").click();
  const news = page.locator("aside .news").first();
  const title = await news.innerText();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  expect(await news.innerText()).toBe(title);
  await news.click();
  await expect(page.locator(".highlighted")).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 850 });
  await button(page, "Market").click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "output/market-qa/mobile-news.png" });
});

test("max, partial sale and view controls preserve intraday data", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  const prices = () => page.locator(".item .num").allInnerTexts();
  const initial = await prices();
  await button(page, "Max Buy Cannabis").click();
  await expect(page.locator(".review")).toContainText("Heat 0 →");
  await button(page, "Confirm buy").click();
  expect(await prices()).toEqual(initial);
  await button(page, "Held").click();
  await page.getByLabel("Search goods").fill("Can");
  await button(page, "Sort by Held").click();
  await page.getByLabel("Cannabis quantity", { exact: true }).fill("2");
  await button(page, "Sell Cannabis").click();
  await button(page, "Confirm sell").click();
  await expect(page.locator(".filters")).toContainText("Held ↑");
  await expect(page.locator(".item")).toHaveCount(1);
  await button(page, "Sell All Cannabis").click();
  await button(page, "Confirm sell").click();
  await expect(page.locator(".item")).toHaveCount(0);
  await button(page, "Rest").click();
  await expect(page.getByRole("dialog")).toContainText("Health");
  await button(page, "Close").click();
  await expect(page.locator(".date")).toHaveText("Day 1");
  await button(page, "Hospital").click();
  await resolve(page);
  await expect(page.locator(".date")).toHaveText("Day 2");
  await expect(page.locator(".trend svg")).toHaveCount(23);
  await expect(page.locator(".item .num").first()).toHaveCSS("animation-name", "none");
  await button(page, "More").click();
  await button(page, "How to play").click();
  await expect(page.getByText("Your first day")).toBeVisible();
});

test("large type, long city and commodity names, business controls and loan return", async ({
  page,
}) => {
  const g = newGame("type");
  g.city = 12;
  g.visited.push(12);
  g.cash = 1e9;
  step(g, { type: "hospital" });
  await restore(page, g);
  await button(page, "Settings").click();
  await page.getByLabel("Larger type").check();
  await button(page, "Market").click();
  for (const width of [320, 390, 768, 844, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: width === 844 ? 390 : 850 });
    await page.waitForTimeout(100);
    await page.screenshot({ path: "output/market-qa/large-" + width + ".png" });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      String(width),
    ).toBeLessThanOrEqual(width);
  }
  await button(page, "Assets").click();
  const card = page.locator(".catalog section").filter({ hasText: "Vending machines" });
  await card.getByRole("button", { name: /Buy/ }).click();
  await card.getByRole("button", { name: /Upgrade/ }).click();
  await button(page, "Owned").click();
  await expect(card).toContainText("Level 1");
  await card.getByRole("button", { name: /Sell/ }).click();
  await expect(page.getByText("No holdings in this category.")).toBeVisible();
});

test("all sort fields reverse with a keyboard and keep search results", async ({ page }) => {
  const g = newGame("ordering");
  g.cash = 50000;
  step(g, { type: "hospital" });
  for (const [id, qty] of [
    [0, 2],
    [18, 3],
    [11, 1],
  ])
    step(g, { type: "buy", id, qty });
  await restore(page, g);
  await button(page, "Held").click();
  for (const name of [
    "Commodity",
    "Tier",
    "Buy price",
    "Resale price",
    "30 days",
    "Day %",
    "Held",
    "Average cost",
    "P/L",
  ]) {
    await button(page, "Search and sort").click();
    const field = page.getByRole("dialog").getByRole("button", { name: name + " ↕", exact: true });
    await field.press("Enter");
    await page.keyboard.press("Escape");
    const labels = () => page.locator(".item .name b").allTextContents();
    const ordered = await labels();
    expect(ordered).toHaveLength(3);
    await button(page, name + " ↑").press("Enter");
    expect(await labels()).toEqual(ordered.reverse());
  }
  await page.getByLabel("Search goods").fill("MDMA");
  await expect(page.locator(".item")).toHaveCount(1);
});

test("offline debt preview and education on a phone", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 850 });
  const g = newGame("interest");
  step(g, { type: "borrow", qty: 1000 });
  for (let i = 0; i < 3; i++) step(g, { type: "hospital" });
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Next day").click();
  await expect(page.locator("dialog")).toContainText("Debt $1,000 → $1,001");
  await page.screenshot({ path: "output/market-qa/debt.jpg" });
  await resolve(page);
  await button(page, "Assets").click();
  await expect(page.locator(".bank")).toContainText("Debt $1,001");
  await button(page, "Travel").click();
  await page.getByLabel("Destination", { exact: true }).selectOption("14");
  await page.getByText("How costs are estimated").click();
  await expect(page.getByText(/5,570 km/)).toBeVisible();
  await page.screenshot({ path: "output/market-qa/costs.jpg", fullPage: true });
  await button(page, "More").click();
  await button(page, "Encyclopedia").click();
  await page.getByText("Medical costs by diagnosis").click();
  await expect(page.getByText("Opioids · $11,871")).toBeVisible();
  await page.screenshot({ path: "output/market-qa/diagnosis.jpg", fullPage: true });
});

test("collector pauses after seven days, restores offline and accepts repayment", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 850 });
  const g = newGame("collector-ui");
  g.cash = 12000;
  step(g, { type: "borrow", qty: 1000 });
  for (let i = 0; i < 6; i++) step(g, { type: "hospital" });
  await restore(page, g);
  await button(page, "Hospital").click();
  await expect(page.locator("dialog")).toContainText("Debt collector tomorrow");
  await page.locator("dialog .gold").click();
  const encounter = page.getByRole("dialog", { name: "Encounter" });
  await expect(encounter.getByRole("heading", { level: 2 })).toHaveText("Debt collector");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(encounter.locator(".decision")).toHaveCount(4);
  await page.screenshot({ path: "output/market-qa/collector.jpg" });
  await page.locator(".battle-quick>summary").click();
  await encounter.getByRole("button", { name: /Pay half/ }).click();
  await expect(page.locator("dialog")).toContainText("The collector will be back on day 13.");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "output/battle-qa/result-collector.jpg" });
  await button(page, "Continue").click();
  await button(page, "Assets").click();
  await expect(page.locator(".bank")).toContainText("Debt $501");
  await page.getByLabel("Amount", { exact: true }).fill("501");
  await button(page, "Repay").click();
  await expect(page.locator(".bank")).toContainText("Debt $0");
});

test("a held local shortage leads World news and can be sold after an offline reload", async ({
  page,
  context,
}) => {
  const g = newGame("find9");
  step(g, { type: "buy", id: 18, qty: 6 });
  for (let i = 0; i < 5; i++) step(g, { type: "advance" });
  expect(g.day).toBe(6);
  await page.setViewportSize({ width: 1440, height: 900 });
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await button(page, "Next day").click();
  await resolve(page);
  const cards = page.locator("aside .news");
  await expect(cards.first()).toContainText("Cannabis · Shortage · 6 held");
  await expect(cards.filter({ hasText: "Local ·" })).toHaveCount(2);
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  const before = await snapshot(page);
  await page.screenshot({ path: "output/news-tuning/desktop.png", animations: "disabled" });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.reload();
  await button(page, "Continue game").click();
  await page.getByRole("button", { name: /World news/ }).click();
  const news = page.getByRole("dialog", { name: "World news" });
  await news.getByLabel("Only markets I can reach in time").check();
  const first = news.locator(".news").first();
  await expect(first).toContainText("Cannabis · Shortage · 6 held");
  expect(await news.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: "output/news-tuning/phone.png", animations: "disabled" });
  await first.click();
  await expect(page.locator("#quote-18")).toHaveClass(/highlighted/);
  await button(page, "Sell All Cannabis").click();
  await button(page, "Confirm sell").click();
  const after = await snapshot(page);
  expect(after.inventory[18]).toBe(0);
  expect(after.cash).toBeGreaterThan(before.cash + 6 * g.basis[18]);
  expect(after.day).toBe(before.day);
});
test("World news shows both price directions and filters reachable markets offline", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await start(page);
  const cards = page.locator("aside .news");
  await expect(cards).toHaveCount(4);
  await expect(cards.filter({ hasText: "Shortage" }).first()).toBeVisible();
  await expect(cards.filter({ hasText: "Surplus" }).first()).toBeVisible();
  await button(page, "Compare markets").click();
  const news = page.getByRole("dialog", { name: "World news" });
  const stories = news.locator(".news");
  await expect(stories).toHaveCount(6);
  const snapshot = await stories.allTextContents();
  await news.getByRole("button", { name: "Shortages", exact: true }).click();
  await expect(stories).toHaveCount(3);
  await expect(stories.locator("b.up")).toHaveCount(3);
  await news.getByLabel("Only markets I can reach in time").check();
  await expect(stories).toHaveCount(2);
  await expect(stories.filter({ hasText: "Requires" })).toHaveCount(0);
  await news.getByRole("button", { name: "Surpluses", exact: true }).click();
  await expect(stories.locator("b.down")).toHaveCount(2);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.setViewportSize({ width: 360, height: 805 });
  await page.reload();
  await button(page, "Continue game").click();
  await page.getByRole("button", { name: /World news/ }).click();
  await expect(stories).toHaveCount(6);
  expect(await stories.allTextContents()).toEqual(snapshot);
  await news.getByRole("button", { name: "Shortages", exact: true }).click();
  await news.getByLabel("Only markets I can reach in time").check();
  expect(await news.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await expect(news.getByRole("button", { name: "Shortages", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.waitForTimeout(260);
  await page.screenshot({ path: "output/market-qa/shortages-phone.jpg" });
  await stories.filter({ hasText: "fare" }).first().click();
  await expect(page.locator(".highlighted")).toHaveCount(1);
  await expect(page.locator(".date")).toHaveText("Day 1");
});

test("city price guide survives offline restore and fits the phone chart", async ({ page, context }) => {
  await start(page);
  await page.setViewportSize({ width: 360, height: 790 });
  await button(page, "Cannabis 30-day chart").click();
  const range = page.locator(".quote-range");
  await expect(range).toContainText(/Typical here.*\$\d+.*Game range.*\$\d+–\$\d+/);
  const initial = await range.innerText();
  const chart = page.getByRole("dialog");
  expect(await chart.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: "output/market-qa/price-guide.jpg" });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Cannabis 30-day chart").click();
  expect(await range.innerText()).toEqual(initial);
  await button(page, "Close").click();
  await expect(page.locator(".date")).toHaveText("Day 1");
});

async function snapshot(page: Page) {
  return page.evaluate(() => JSON.parse(Reflect.get(window, "render_game_to_text")()));
}
async function advance(page: Page, ms: number) {
  await page.evaluate((t) => Reflect.get(window, "advanceTime")(t), ms);
}
test("collector block, first offline launch, restore and escape", async ({ page, context }) => {
  const g = newGame("collector-ui");
  g.cash = 12000;
  step(g, { type: "borrow", qty: 1000 });
  for (let i = 0; i < 6; i++) step(g, { type: "hospital" });
  step(g, { type: "hire", id: 0 });
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await button(page, "Hospital").click();
  await page.locator("dialog .gold").click();
  await shooter(page).click();
  await expect(button(page, "Start")).toBeEnabled({ timeout: 30000 });
  const before = await snapshot(page);
  expect(before.encounter.scene.allies).toHaveLength(1);
  await button(page, "Start").click();
  const initial = await snapshot(page);
  expect(initial.arena.layout).toBe(3);
  expect(
    initial.arena.actors.filter((a: { ally: boolean }) => a.ally).map((a: { id: string }) => a.id),
  ).toEqual(before.encounter.scene.allies.map((a: { id: string }) => a.id));
  expect(initial.arena.exit).toEqual({ x: 50, z: -50 });
  await advance(page, 3600);
  await page.keyboard.down("ArrowRight");
  await advance(page, 100);
  await page.keyboard.up("ArrowRight");
  expect((await snapshot(page)).arena.p.yaw).toBeGreaterThan(0);
  await page.screenshot({ path: "output/arena/block.jpg" });
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Start").click();
  expect((await snapshot(page)).encounter.scene).toEqual(before.encounter.scene);
  await page.evaluate(() => {
    const read = () => JSON.parse(Reflect.get(window, "render_game_to_text")()).arena;
    const next = Reflect.get(window, "advanceTime");
    function hold(code: string, ms: number) {
      window.dispatchEvent(new KeyboardEvent("keydown", { code }));
      next(ms);
      window.dispatchEvent(new KeyboardEvent("keyup", { code }));
    }
    window.dispatchEvent(new KeyboardEvent("keydown", { code: "ShiftLeft" }));
    hold("KeyW", ((read().p.z + 40) * 1000) / 6);
    hold("KeyD", ((50 - read().p.x) * 1000) / 6);
    hold("KeyW", 2000);
    window.dispatchEvent(new KeyboardEvent("keyup", { code: "ShiftLeft" }));
  });
  await expect(page.locator(".battle-result h2")).toHaveText("Got away");
  await expect(button(page, "Continue")).toBeEnabled();
  const after = await snapshot(page);
  expect(after.day).toBe(before.day);
  expect(after.debt).toBe(before.debt);
  expect(after.cash).toBe(before.cash);
  expect(after.collection.stage).toBe(1);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(page.locator(".battle-result h2")).toHaveText("Got away");
  expect((await snapshot(page)).report).toBe(after.report);
});

test.describe("desktop arena", () => {
  const capture = !!process.env.NATIVE_POINTER;
  for (const [kind, seed] of [
    ["police", "scene2"],
    ["gang", "scene19"],
  ]) {
    test("street entry, pointer lock, pause and concession " + kind, async ({ page }) => {
      if (capture) {
        const session = await page.context().newCDPSession(page);
        await session.send("Emulation.setFocusEmulationEnabled", { enabled: false });
        await page.bringToFront();
      }
      await restore(page, newGame(seed));
      await button(page, "Next day").click();
      await page.locator("dialog .gold").click();
      await shooter(page).click();
      await button(page, "Start").click();
      if (capture)
        await expect.poll(() => page.evaluate(() => !!document.pointerLockElement)).toBe(true);
      const before = await snapshot(page);
      expect(before.encounter.kind).toBe(kind);
      expect(before.arena.layout).toBe(3);
      expect(before.arena.actors.every((actor: { faction: string }) => actor.faction === kind)).toBe(
        true,
      );
      expect(before.arena.actors).toHaveLength(before.encounter.scene.enemies.length);
      if (capture) {
        await page.waitForTimeout(1400);
        const profile = (await snapshot(page)).arena;
        console.log(kind, profile.fps, "fps", profile.calls, "draws");
        await page.screenshot({ path: "output/arena/native-" + kind + ".jpg" });
      }
      await page.mouse.move(630, 352);
      await page.mouse.move(650, 365);
      expect((await snapshot(page)).arena.p.yaw).not.toBe(before.arena.p.yaw);
      await page.mouse.down();
      await advance(page, 200);
      await page.mouse.up();
      expect((await snapshot(page)).arena.p.ammo).toBeLessThan(6);
      if (await page.evaluate(() => !!document.pointerLockElement))
        await page.evaluate(() => document.exitPointerLock());
      else await page.keyboard.press("Escape");
      await expect(button(page, "Resume")).toBeVisible();
      const paused = await snapshot(page);
      await advance(page, 9000);
      expect((await snapshot(page)).arena.time).toBe(paused.arena.time);
      await button(page, "Resume").click();
      await page.evaluate(() => window.dispatchEvent(new Event("blur")));
      await expect(button(page, "Resume")).toBeVisible();
      page.once("dialog", (d) => d.accept());
      await button(page, "Concede").click();
      await expect(button(page, "Continue")).toBeEnabled();
      const after = await snapshot(page);
      expect(after.day).toBe(2);
      expect(after.stats[kind]).toBe(1);
      expect(after.prison).toBe(kind === "police" ? 1 : 0);
    });
  }
});
test("unavailable WebGL leaves the encounter unsettled until retry", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (...args: unknown[]) {
        if (args[0] === "webgl2" && sessionStorage.getItem("fail")) return null;
        return Reflect.apply(original, this, args);
      },
    });
  });
  const g = newGame("missing");
  g.encounter = incident(g, "police");
  await restore(page, g);
  await page.evaluate(() => sessionStorage.setItem("fail", "1"));
  await shooter(page).click();
  await expect(button(page, "Retry")).toBeVisible();
  expect((await snapshot(page)).stats.police).toBe(0);
  await page.evaluate(() => sessionStorage.removeItem("fail"));
  await button(page, "Retry").click();
  await button(page, "Start").click();
  await page.keyboard.press("Escape");
  await expect(button(page, "Resume")).toBeVisible();
});
// Sample and tap on the same painted frame, independent of runner latency.
async function tapMarker(page: Page, aim: "middle" | "early" = "middle") {
  await page.waitForFunction((aim) => {
    const cursor = document.querySelector(".timing-cursor");
    const target = document.querySelector(".timing-zone");
    const panel = document.querySelector<HTMLButtonElement>(".timing");
    if (!cursor || !target || !panel) return false;
    const bar = cursor.parentElement!.getBoundingClientRect();
    const zone = target.getBoundingClientRect();
    const marker = cursor.getBoundingClientRect();
    const pos = marker.left + marker.width / 2;
    const goal =
      aim === "middle"
        ? zone.left + (zone.width < 18 ? 0 : zone.width * 0.46)
        : bar.left + bar.width * 0.05;
    if (pos < goal) return false;
    panel.click();
    return true;
  }, aim);
}
async function escapeGame(page: Page) {
  await button(page, "Start Run").click();
  await tapMarker(page);
  await expect(page.locator(".timing-steps i[data-hit=true]")).toHaveCount(1);
  await tapMarker(page);
}
test.describe("mobile meters", () => {
  test.use({ hasTouch: true, isMobile: true });
  test("a wide tablet, portrait and landscape phone all use the same meter", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const g = newGame("phone-turn");
    g.encounter = incident(g, "gang");
    await page.setViewportSize({ width: 1366, height: 1024 });
    await restore(page, g);
    await expect(shooter(page)).toBeDisabled();
    await slider(page).tap();
    const start = button(page, "Start Strike");
    const street = shooter(page);
    for (const [width, height] of [
      [1366, 1024],
      [390, 844],
      [932, 430],
    ]) {
      await page.setViewportSize({ width, height });
      await expect(start).toBeVisible();
      await expect(street).toHaveCount(0);
      await expect(page.locator(".arena")).toHaveCount(0);
      expect((await snapshot(page)).battle.round).toBe(1);
    }
    await start.tap();
    const tap = page.locator("button.timing");
    await expect(tap).toBeVisible();
    await page.screenshot({ path: "output/mobile-meter/landscape.png" });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(tap).toBeVisible();
    await expect(street).toHaveCount(0);
    await page.waitForFunction(() => {
      const timing = JSON.parse(Reflect.get(window, "render_game_to_text")()).battle.timing;
      return timing?.ready && timing.position >= timing.zone.center - 125;
    });
    await tap.tap();
    await expect(page.locator(".battle-head")).toContainText("Round 2");
    const turn = (await snapshot(page)).encounter.meter;
    expect(turn.last).toContain("resolve");
    await expect(page.getByTestId("save-state")).toHaveText("Saved");
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    await button(page, "Continue game").tap();
    await expect(page.locator(".battle-head")).toContainText("Round 2");
    expect((await snapshot(page)).encounter.meter).toEqual(turn);
    await expect(street).toHaveCount(0);
    await button(page, "Run").tap();
    await escapeGame(page);
    await expect(page.locator(".battle-result h2")).toHaveText("Got away");
    await button(page, "Continue").tap();
    expect((await snapshot(page)).stats.gang).toBe(1);
    expect(errors).toEqual([]);
  });
  test("a saved street setup opens as a timed encounter on a phone", async ({ page }) => {
    const g = newGame("resume-mobile");
    g.encounter = incident(g, "police");
    step(g, { type: "enterScene" });
    await page.setViewportSize({ width: 844, height: 390 });
    await restore(page, g);
    await expect(page.locator(".arena, .battle-quick")).toHaveCount(0);
    await button(page, "Run").tap();
    await escapeGame(page);
    await expect(page.locator(".battle-result h2")).toHaveText("Got away");
    await button(page, "Continue").tap();
    expect(await snapshot(page)).toMatchObject({
      id: g.id,
      day: g.day,
      stats: { police: 1 },
      encounter: null,
    });
  });
  for (const kind of ["police", "gang", "collector"] as const)
    test("battle roster, assist and offline run · " + kind, async ({ page, context }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const g = newGame("battle-" + kind);
      const count = kind === "collector" ? 15 : kind === "gang" ? 3 : 1;
      g.rank = 4;
      g.health = 175;
      g.capacity += count * 4;
      for (const n of g.npcs.slice(0, count)) n.hired = true;
      g.npcs[0].health = 70;
      if (kind === "collector") {
        g.debt = 1000;
        g.collection = { due: 1, stage: 4 };
      }
      g.encounter = incident(g, kind);
      g.rng = 12345;
      await page.setViewportSize({ width: 390, height: 844 });
      await restore(page, g);
      await slider(page).click();
      const battle = page.locator("dialog.battle");
      const roster = battle.locator(".battle-roster button");
      await expect(roster).toHaveCount(count);
      for (const [width, height] of [
        [1366, 1024],
        [844, 390],
        [667, 375],
        [390, 844],
        [320, 680],
      ]) {
        await page.setViewportSize({ width, height });
        await expect
          .poll(() => battle.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
          .toBe(true);
        await page.waitForTimeout(150);
        const party = await battle.locator(".battle-party").boundingBox();
        const footer = await battle.locator(".battle-foot").boundingBox();
        expect(party!.y + party!.height).toBeLessThanOrEqual(footer!.y + 1);
        await page.screenshot({ path: "output/mobile-meter/" + kind + width + ".jpg" });
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await roster.first().tap();
      if (count > 1) {
        const picker = page.getByLabel("Choose crew member");
        await picker.selectOption(g.npcs[count - 1].id);
        await expect(battle.locator(".battle-explain p")).toContainText(g.npcs[count - 1].name);
        await picker.selectOption(g.npcs[0].id);
      }
      await page.screenshot({ path: "output/mobile-meter/assist-" + kind + ".jpg" });
      await button(page, "Confirm Crew assist").click();
      await expect(page.locator(".timing")).toHaveCount(0);
      await expect(battle.locator(".battle-head")).toContainText("Round 2");
      await expect(roster).toHaveCount(count - 1);
      await expect(battle.locator(".battle-feedback")).toContainText("Injured");
      const text = await battle.locator(".battle-feedback").innerText();
      await expect(page.getByTestId("save-state")).toHaveText("Saved");
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await context.setOffline(true);
      await page.reload();
      await button(page, "Continue game").click();
      await expect(battle.locator(".battle-feedback")).toHaveText(text);
      await expect(roster).toHaveCount(count - 1);
      if (kind === "police") await page.setViewportSize({ width: 844, height: 390 });
      await button(page, "Run").click();
      await button(page, "Start Run").click();
      const unobstructed = await page.locator(".timing").evaluate((button) => {
        const { x, y } = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(x + 20, y + 35));
      });
      expect(unobstructed).toBe(true);
      await tapMarker(page);
      await expect(page.locator(".timing-steps i[data-hit=true]")).toHaveCount(1);
      await page.screenshot({ path: "output/mobile-meter/run-" + kind + ".jpg" });
      await tapMarker(page);
      await expect(page.locator("dialog.battle-result h2")).toHaveText("Got away");
      expect(errors).toEqual([]);
    });

  test("counterattack locks input and requires another command before confirming", async ({ page }) => {
    const g = newGame("counter");
    g.encounter = incident(g, "gang");
    await page.setViewportSize({ width: 390, height: 844 });
    await restore(page, g);
    await slider(page).click();
    const dialog = page.locator("dialog.battle");
    const confirm = dialog.locator(".battle-explain button");
    const spam = () =>
      confirm.evaluate((el) => {
        for (let i = 0; i < 15; i++) (el as HTMLButtonElement).click();
      });
    await confirm.dblclick();
    await expect(page.locator(".timing")).toBeVisible();
    await tapMarker(page);
    await expect(dialog.locator(".battle-feedback")).toContainText("Critical hit!");
    await expect(confirm).toBeDisabled();
    await spam();
    await expect(dialog.locator(".battle-feedback")).toContainText("Counter");
    await expect(confirm).toBeDisabled();
    await spam();
    await page.waitForTimeout(300);
    await page.screenshot({ path: "output/mobile-meter/counter.jpg" });
    await expect(dialog.locator(".battle-head")).toContainText("Round 2");
    await expect(confirm).toBeDisabled();
    await spam();
    await expect(dialog.locator(".battle-head")).toContainText("Round 2");
    await button(page, "Strike").click();
    await expect(dialog.locator(".battle-intent")).toContainText("Heavy counter");
    await expect(dialog.locator(".battle-explain")).toContainText("50% stronger");
    await expect(button(page, "Guard")).toHaveCount(0);
    await button(page, "Recover").click();
    await expect(dialog.locator(".battle-intent")).not.toContainText("Heavy counter");
    await button(page, "Confirm Recover").click();
    await expect(dialog.locator(".battle-head")).toContainText("Round 3");
    await expect(confirm).toBeDisabled();
  });

  test("battle music, effects and return to the city work offline", async ({ page, context }) => {
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start;
      const sounds = { loops: 0, effects: 0 };
      Object.assign(window, { sounds });
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (
          this.loop &&
          this.buffer?.numberOfChannels === 2 &&
          Math.abs(this.loopEnd - this.loopStart - 51.2) < 0.001
        )
          sounds.loops++;
        if (!this.loop && this.buffer && this.buffer.duration < 1) sounds.effects++;
        start.apply(this, args);
      };
    });
    const read = () =>
      page.evaluate(() => (window as unknown as { sounds: { loops: number; effects: number } }).sounds);
    const g = newGame("sound-check0");
    g.encounter = incident(g, "collector");
    g.debt = 250;
    g.collection = { due: 1, stage: 0 };
    await page.setViewportSize({ width: 390, height: 844 });
    await restore(page, g);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    await button(page, "Continue game").click();
    await slider(page).click();
    expect(await read()).toEqual({ loops: 0, effects: 0 });
    await button(page, "Enable battle audio").click();
    await expect.poll(read).toMatchObject({ loops: 1 });
    await button(page, "Mute battle audio").click();
    await button(page, "Enable battle audio").click();
    await expect.poll(read).toMatchObject({ loops: 2 });
    await button(page, "Start Strike").click();
    await tapMarker(page);
    await expect.poll(async () => (await read()).effects).toBeGreaterThanOrEqual(2);
    await page.locator(".battle-commands button").last().click();
    await escapeGame(page);
    await expect.poll(async () => (await read()).effects).toBeGreaterThan(2);
    await expect(page.locator("dialog.battle-result h2")).toHaveText("Got away");
    await expect.poll(read).toMatchObject({ loops: 3 });
  });
  test("missed taps, timeout and a failed sprint each allow exactly one reply", async ({ page }) => {
    const g = newGame("missed");
    g.encounter = incident(g, "gang");
    await page.setViewportSize({ width: 390, height: 844 });
    await restore(page, g);
    await slider(page).click();
    await page.setViewportSize({ width: 320, height: 680 });
    await button(page, "Start Strike").click();
    await expect(page.locator(".timing")).toBeVisible();
    await page.screenshot({ path: "output/mobile-meter/strike-mobile.jpg" });
    await tapMarker(page, "early");
    await expect(page.locator(".battle-feedback")).toContainText("Miss!");
    await expect(page.locator(".battle-head")).toContainText("Round 2");
    await button(page, "Run").click();
    await button(page, "Start Run").click();
    await tapMarker(page, "early");
    await expect(page.locator(".timing-steps i[data-hit=false]")).toHaveCount(1);
    await tapMarker(page, "early");
    await expect(page.locator(".battle-feedback")).toContainText("Caught");
    await expect(page.locator(".battle-head")).toContainText("Round 3");
    await button(page, "Strike").click();
    await button(page, "Start Strike").click();
    await expect(page.locator(".battle-feedback")).toContainText("Miss!", { timeout: 6500 });
    await expect(page.locator(".battle-head")).toContainText("Round 4");
  });
  test("the smallest escape target stays visible and playable on a phone offline", async ({
    page,
    context,
  }) => {
    const g = newGame("narrow-escape");
    g.rank = 4;
    g.health = 175;
    g.debt = 1000;
    g.collection = { due: 1, stage: 0 };
    g.encounter = incident(g, "collector");
    g.encounter.danger = 10;
    step(g, { type: "enterTiming" });
    for (let round = 1; round <= 5; round++)
      step(g, { type: "battle", move: "Run", round, marks: [0, 0] });
    await page.setViewportSize({ width: 320, height: 700 });
    await restore(page, g);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await page.reload();
    await button(page, "Continue game").click();
    await button(page, "Run").click();
    await button(page, "Start Run").click();
    const zone = page.locator(".timing-zone");
    expect(await zone.evaluate((el) => el.style.width)).toBe("2%");
    await page.screenshot({ path: "output/mobile-meter/narrow-phone.jpg" });
    await tapMarker(page);
    await expect(page.locator(".timing-steps i[data-hit=true]")).toHaveCount(1);
    await tapMarker(page);
    await expect(page.locator("dialog.battle-result h2")).toHaveText("Got away");
  });
});

test("desktop window size gates the street and a committed meter round stays timed", async ({
  page,
}) => {
  const g = newGame("window");
  g.encounter = incident(g, "gang");
  await page.setViewportSize({ width: 1024, height: 600 });
  await restore(page, g);
  await expect(shooter(page)).toBeVisible();
  for (const [width, height] of [
    [1023, 768],
    [1280, 599],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(slider(page)).toBeEnabled();
    await expect(shooter(page)).toBeDisabled();
  }
  await slider(page).click();
  await button(page, "Recover").click();
  await button(page, "Confirm Recover").click();
  await expect(page.locator(".battle-head")).toContainText("Round 2");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload();
  await button(page, "Continue game").click();
  await expect(page.locator(".battle-head")).toContainText("Round 2");
  await expect(shooter(page)).toHaveCount(0);
});

test("legacy battle victory restores Career once and preserves the original debt offline", async ({
  page,
  context,
}) => {
  const g = newGame("old-visit");
  g.debt = 550;
  g.collection = { due: 1, stage: 0 };
  step(g, { type: "hire", id: 0 });
  g.encounter = incident(g, "collector");
  Object.assign(g.encounter, {
    round: 5,
    battle: { resolve: 1, opponents: 1, last: "Old", intent: 1, stamina: 1 },
  });
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await button(page, "Enable battle audio").click();
  await button(page, "Mute battle audio").click();
  await button(page, "Start").click();
  await page.keyboard.press("Enter");
  await expect(page.locator(".battle-result h2")).toHaveText("Victory");
  await expect(button(page, "Continue")).toBeEnabled();
  const after = await snapshot(page);
  expect(after.collection).toEqual({ due: 6, stage: 1 });
  expect(after.debt).toBe(550);
  expect(after.cash).toBe(g.cash + 150);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(page.locator(".battle-result h2")).toHaveText("Victory");
  const restored = await snapshot(page);
  expect(restored.cash).toBe(after.cash);
  expect(restored.npcs).toEqual(after.npcs);
  expect(restored.collection).toEqual(after.collection);
  await button(page, "Continue").click();
  await button(page, "Career").first().click();
  await expect(page.locator("main")).toContainText("Victory");
});
test("incapacitation after cooldown exhaustion archives a single career", async ({ page }) => {
  const g = newGame("end-of-street");
  g.health = 1;
  g.cooldown = 2;
  g.encounter = incident(g, "gang");
  await restore(page, g);
  await shooter(page).click();
  await button(page, "Start").click();
  await advance(page, 5000);
  await expect(page.getByRole("dialog")).toContainText("Died");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Hall of Fame").click();
  await expect(button(page, "View retrospective")).toHaveCount(1);
});

test("an interrupted verdict write retries without settling twice", async ({ page }) => {
  const g = newGame("retry-verdict");
  g.encounter = incident(g, "police");
  await restore(page, g);
  await shooter(page).click();
  await expect(button(page, "Start")).toBeEnabled({ timeout: 30000 });
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === "campaigns") {
        IDBObjectStore.prototype.put = original;
        throw new DOMException("Test save failure", "QuotaExceededError");
      }
      return Reflect.apply(original, this, args);
    };
  });
  page.once("dialog", (d) => d.accept());
  await button(page, "Concede").click();
  await expect(button(page, "Retry save")).toBeVisible();
  await expect(button(page, "Continue")).toHaveCount(0);
  await button(page, "Retry save").click();
  await expect(button(page, "Continue")).toBeEnabled();
  const verdict = await snapshot(page);
  expect(verdict.arrests).toBe(1);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(button(page, "Continue")).toBeEnabled();
  expect((await snapshot(page)).arrests).toBe(1);
});

test("an unfinished North Pier save keeps its encounter and settles once across an offline reload", async ({
  page,
  context,
}) => {
  const g = newGame("retained-layout");
  g.encounter = incident(g, "gang");
  g.encounter.scene = setup(g, 1, undefined, 2);
  await restore(page, g);
  await button(page, "Start").click();
  const restored = await snapshot(page);
  expect(restored.encounter.scene).toEqual(g.encounter.scene);
  expect(restored.arena.exit.z).toBe(-50);
  await page.keyboard.press("Escape");
  page.once("dialog", (d) => d.accept());
  await button(page, "Concede").click();
  await button(page, "Continue").click();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  const next = await snapshot(page);
  expect(next.id).toBe(g.id);
  expect(next.stats.gang).toBe(1);
  expect(next.encounter).toBeNull();
});

test("new career reaches the street from Market and returns to that same career offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await button(page, "New game").click();
  await page.getByPlaceholder("Random").fill("scene2");
  await button(page, "Begin career").click();
  await expect(button(page, "Next day")).toBeVisible();
  const first = await snapshot(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await button(page, "Next day").click();
  await page.locator("dialog .gold").click();
  await shooter(page).click();
  await button(page, "Start").click();
  const scene = await snapshot(page);
  expect(scene.id).toBe(first.id);
  expect(scene.arena.layout).toBe(3);
  expect(scene.encounter.kind).toBe("police");
  expect(scene.day).toBe(2);
  await page.keyboard.press("Escape");
  page.once("dialog", (d) => d.accept());
  await button(page, "Concede").click();
  await button(page, "Continue").click();
  await page.reload();
  await button(page, "Continue game").click();
  const result = await snapshot(page);
  expect(result.id).toBe(first.id);
  expect(result.stats.police).toBe(1);
  expect(result.arrests).toBe(1);
  expect(result.day).toBe(2);
  expect(result.encounter).toBeNull();
});

test("paired news, keeping a fare, and trading back home offline", async ({ page, context }) => {
  const g = newGame("routes-6");
  await page.setViewportSize({ width: 1440, height: 960 });
  await restore(page, g);
  const cards = page.locator("aside .news");
  await expect(cards.first()).toContainText("Shortage in Paris");
  await expect(cards.nth(1)).toContainText("Matches local surplus");
  await expect(cards.filter({ hasText: "Requires" })).toHaveCount(0);
  await page.screenshot({ path: "output/routes/market.png", animations: "disabled" });
  await cards.first().click();
  const row = page.locator("#quote-5");
  await expect(row).toHaveClass(/highlighted/);
  await row.getByRole("button", { name: /Max Buy/ }).click();
  await page.setViewportSize({ width: 320, height: 740 });
  const keep = page.getByRole("button", { name: /Buy 9 and keep .* for Paris/ });
  await keep.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "output/routes/fare.png", animations: "disabled" });
  await keep.click();
  await button(page, "Confirm buy").click();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  expect((await snapshot(page)).inventory[5]).toBe(9);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  async function follow(city: string) {
    await page.getByRole("button", { name: /World news/ }).click();
    const news = page.getByRole("dialog", { name: "World news" });
    await news.getByLabel("Only markets I can reach in time").check();
    expect(await news.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    await page.screenshot({ path: "output/routes/to-" + city + ".png", animations: "disabled" });
    await news
      .locator(".news")
      .filter({ hasText: "Matches local surplus" })
      .filter({ hasText: city })
      .click();
    await button(page, "Travel to " + city).click();
    await page.getByRole("button", { name: /Travel ·/ }).click();
    await resolve(page);
  }
  async function sell(id: number) {
    const item = page.locator("#quote-" + id);
    await item.getByRole("button", { name: /Sell All/ }).click();
    await button(page, "Confirm sell").click();
    await expect(page.getByTestId("save-state")).toHaveText("Saved");
    expect((await snapshot(page)).inventory[id]).toBe(0);
  }
  await follow("Paris");
  await sell(5);
  expect((await snapshot(page)).cash).toBeGreaterThan(g.cash);
  const back = page.locator("#quote-2");
  await back.getByRole("spinbutton").fill("4");
  await back.getByRole("button", { name: /^Buy / }).click();
  await button(page, "Confirm buy").click();
  await follow("New York");
  await sell(2);
  const end = await snapshot(page);
  expect(end).toMatchObject({ city: 0, day: 3, recentArrivals: [2, 3] });
  expect(end.cash).toBeGreaterThan(g.cash);
});

test("the third arrival previews easy travel rivals and restores the encounter offline", async ({
  page,
  context,
}) => {
  const g = newGame("frequent-46");
  for (const id of [5, 0]) step(g, { type: "travel", id });
  await page.setViewportSize({ width: 1440, height: 900 });
  await restore(page, g);
  await button(page, "Travel").click();
  await page.getByLabel("Destination", { exact: true }).selectOption("5");
  const bonus = "Includes +4% for easy travel rivals";
  await expect(page.getByText(bonus)).toBeVisible();
  await page.getByRole("button", { name: /Travel ·/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Gang 7%");
  await expect(dialog).toContainText(bonus);
  await page.screenshot({ path: "output/routes/risk.png", animations: "disabled" });
  await dialog.locator(".gold").click();
  await expect(dialog).toContainText("Travel rivals · Easy · Street Hustler");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.setViewportSize({ width: 320, height: 740 });
  await page.reload();
  await button(page, "Continue game").click();
  await expect(dialog).toContainText("Travel rivals · Easy · Street Hustler");
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await page.screenshot({ path: "output/routes/rival.png", animations: "disabled" });
  await dialog.getByText("Negotiate or hire a mediator", { exact: true }).click();
  await dialog.getByRole("button", { name: /Negotiate · 92% clear/ }).click();
  await button(page, "Continue").click();
  const state = await snapshot(page);
  expect(state).toMatchObject({
    day: 4,
    city: 5,
    stats: { gang: 1 },
    recentArrivals: [],
    encounter: null,
  });
});

test("a tablet reporting desktop Safari still gets the meter with a trackpad", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 1024 },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15",
  });
  await page.addInitScript(() => Object.defineProperty(navigator, "maxTouchPoints", { get: () => 5 }));
  try {
    const g = newGame("tablet");
    g.encounter = incident(g, "gang");
    await restore(page, g);
    await expect(shooter(page)).toBeDisabled();
    await slider(page).click();
    await expect(button(page, "Start Strike")).toBeVisible();
  } finally {
    await page.close();
  }
});

for (const count of [0, 3, 8, 11])
  test("sidebar shows eligible stories · " + count, async ({ page }) => {
    const g = newGame("sidebar");
    g.rank = 4;
    g.cash = 50000;
    g.events = Array.from({ length: count }, (_, i) => ({ ...g.events[0], city: i, good: i }));
    await page.setViewportSize({ width: 1440, height: 960 });
    await restore(page, g);
    const aside = page.locator("aside");
    await expect(aside.locator(".news")).toHaveCount(Math.min(count, 8));
    await expect(aside.locator(".count")).toHaveText(Math.min(count, 8) + " of " + count + " active");
    const compare = button(page, "Compare markets");
    const activity = button(page, "View activity");
    expect((await compare.boundingBox())!.y).toBeLessThan((await activity.boundingBox())!.y);
    if (count > 0)
      expect((await aside.locator(".news").last().boundingBox())!.y).toBeLessThan(
        (await compare.boundingBox())!.y,
      );
    if (count === 11) await aside.screenshot({ path: "output/qa06/sidebar.png" });
    await compare.click();
    await expect(page.locator("dialog .news")).toHaveCount(count);
  });
for (const [i, mode] of ["Easy", "Normal", "Hard", "Extreme"].entries())
  test("read-only rules · " + mode, async ({ page, context }) => {
    const phone = i % 2 === 0;
    const g = newGame("rules", mode);
    await page.setViewportSize({ width: phone ? 320 : 1420, height: 810 });
    await restore(page, g);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    if (phone) await button(page, "More").click();
    await button(page, "Settings").click();
    const before = await snapshot(page);
    const prefs = await page.evaluate(() => localStorage.getItem("options"));
    const link = button(page, "How the game works");
    await link.focus();
    await page.keyboard.press("Enter");
    const book = page.locator(".rulebook");
    await expect(book.locator("th.current").first()).toHaveText(mode);
    await expect(book.locator("td.current").first()).toHaveText(["90%", "85%", "75%", "75%"][i]);
    await expect(book).toContainText(String([3655, 4300, 4730, 5160][i]));
    expect(await page.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
      true,
    );
    await page.screenshot({ path: "output/qa06/" + mode + ".png" });
    await page.keyboard.press("Escape");
    await expect(link).toBeVisible();
    expect(await snapshot(page)).toEqual(before);
    expect(await page.evaluate(() => localStorage.getItem("options"))).toEqual(prefs);
  });
for (const id of [5, 25])
  test("history stays with the trip offline · " + id, async ({ page, context }) => {
    const g = newGame("trip");
    g.cash = 50000;
    await page.setViewportSize({ width: id === 5 ? 360 : 1440, height: 820 });
    await restore(page, g);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await context.setOffline(true);
    await button(page, "Travel").click();
    const select = page.getByLabel("Destination", { exact: true });
    await select.selectOption(String(id));
    const fact = page.locator(".tidbit>p");
    const first = await fact.innerText();
    await expect(page.locator(".tidbit>a")).toContainText("Internet required");
    const before = await snapshot(page);
    await page.locator(".tidbit>button").click();
    await expect(page.locator("dialog")).toContainText(first);
    await page.screenshot({ path: "output/qa06/trip" + id + ".png" });
    await button(page, "Close").click();
    expect(await snapshot(page)).toEqual(before);
    await expect(select).toHaveValue(String(id));
    await page.getByRole("button", { name: /Travel ·/ }).click();
    await resolve(page);
    step(g, { type: "travel", id });
    await expect(fact).toHaveText(first);
    await expect(page.getByTestId("save-state")).toHaveText("Saved");
    await page.reload();
    await button(page, "Continue game").click();
    await expect(fact).toHaveText(first);
    if (g.journey) {
      await button(page, "Next day").click();
      await resolve(page);
      step(g, { type: "advance" });
    }
    await expect(fact).toHaveText(first);
    expect(await snapshot(page)).toMatchObject({
      cash: g.cash,
      day: g.day,
      rng: g.rng,
      prices: g.prices,
      visits: g.visits,
    });
    if (id === 5) {
      await button(page, "Travel").click();
      await select.selectOption("0");
      await page.getByRole("button", { name: /Travel ·/ }).click();
      await resolve(page);
      await button(page, "Travel").click();
      await select.selectOption("5");
      await expect(fact).not.toHaveText(first);
      await button(page, "More").click();
      await button(page, "Encyclopedia").click();
      await button(page, "Cities").click();
      await button(page, "Toronto").click();
      await expect(page.locator(".history-account")).toContainText(first);
      await button(page, "Gang history").click();
      await expect(page.locator(".history-account")).toContainText("Hoe Avenue");
      await page.screenshot({ path: "output/qa06/archive.png" });
    }
  });

test("offline collector repayment and paused trend survive two reloads", async ({ page, context }) => {
  const g = newGame("offline-tier");
  g.cash = 50000;
  step(g, { type: "borrow", qty: 500 });
  const t = g.trends[0];
  g.events.push({
    city: Math.floor(t.index / 23),
    good: t.index % 23,
    start: 1,
    scale: t.up ? -0.2 : 0.2,
    curve: 1,
    duration: 3,
    cause: "Temporary change",
    baseline: 200,
  });
  step(g, { type: "hospital" });
  expect(t.paused).toBe(true);
  g.collection = { stage: 0, due: g.day };
  g.encounter = incident(g, "collector");
  await page.setViewportSize({ width: 390, height: 850 });
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await page.locator(".battle-quick summary").first().click();
  await page.locator("dialog .decision:enabled").first().click();
  await button(page, "Continue").click();
  step(g, { type: "choice", id: 0 });
  step(g, { type: "ack" });
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Assets").click();
  await expect(page.locator(".credit-progress")).toContainText("Tier 1 · 1 qualifying repayment");
  await page.screenshot({ path: "output/qa06/credit.png", animations: "disabled" });
  for (let i = 0; i < 2; i++) {
    // Separate deliberate turns beyond the 310 ms double-submit guard.
    if (i) await page.waitForTimeout(350);
    await button(page, "Next day").click();
    await resolve(page);
    step(g, { type: "advance" });
    if (g.encounter) {
      step(g, { type: "choice", id: 0 });
      step(g, { type: "ack" });
    }
    expect(await snapshot(page)).toMatchObject({
      prices: g.prices,
      rng: g.rng,
      day: g.day,
      repayments: 1,
      debt: 0,
      capacity: 100,
    });
  }
});

test("desktop slider saves before the first move and pays only once offline", async ({
  page,
  context,
}) => {
  const g = newGame("choose");
  g.encounter = { ...incident(g, "gang"), travelRank: 0, danger: 5 };
  await restore(page, g);
  await expect(slider(page)).toContainText("+$75");
  await expect(shooter(page)).toBeEnabled();
  await expect(shooter(page)).toContainText("+$150");
  await expect(page.getByRole("button", { name: /Coming soon/ })).toBeDisabled();
  await page.screenshot({ path: "output/prompt07/desktop.png" });
  await slider(page).click();
  await expect(button(page, "Start Strike")).toBeVisible();
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  const first = await snapshot(page);
  expect(first.encounter.timed).toBe(true);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
  await expect(shooter(page)).toHaveCount(0);
  expect((await snapshot(page)).battle).toEqual(first.battle);
  await button(page, "Start Strike").click();
  await tapMarker(page);
  await expect(page.locator(".battle-result h2")).toHaveText("Victory");
  await expect(page.locator(".battle-result")).toContainText("+$75");
  await expect(page.getByTestId("save-state")).toHaveText("Saved");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.reload();
  await button(page, "Continue game").click();
  await button(page, "Continue").click();
  expect(await snapshot(page)).toMatchObject({ cash: g.cash + 75, encounter: null, stats: { gang: 1 } });
});

test("unsupported modes stay disabled on small screens and without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (...args: unknown[]) {
        return args[0] === "webgl2" ? null : Reflect.apply(original, this, args);
      },
    });
  });
  const g = newGame("no-graphics");
  g.encounter = incident(g, "police");
  await restore(page, g);
  for (const [width, height] of [
    [1280, 720],
    [320, 640],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(slider(page)).toBeEnabled();
    await expect(shooter(page)).toBeDisabled();
    await expect(shooter(page)).toContainText("WebGL 2");
    await expect(page.getByRole("button", { name: /Coming soon/ })).toBeDisabled();
    expect(await page.locator(".opening").evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(
      true,
    );
    await expect(page.locator(".battle-quick>summary")).toBeInViewport();
    await page.screenshot({ path: "output/prompt07/choice-" + width + ".png" });
  }
  expect((await snapshot(page)).encounter).toEqual(g.encounter);
});

test("large Max Buy shows all binding limits and matches the confirmed charge", async ({ page }) => {
  const g = newGame("limit");
  g.day = 601;
  g.rank = 4;
  g.repayments = 10;
  g.capacity = 10000;
  g.inventory[1] = 5000;
  g.cash = 5000 * g.prices[0];
  g.stock[0] = 5000;
  await page.setViewportSize({ width: 320, height: 680 });
  await restore(page, g);
  const row = page.locator("#quote-0");
  await expect(row.locator(".order-limit")).toContainText(
    "Stock 5000 · Max Buy 5000 · Limited by cash + space + stock",
  );
  await button(page, "Max Buy Cocaine").click();
  await expect(row.locator(".review")).toContainText("Heat 0 → 50");
  await row.scrollIntoViewIfNeeded();
  await page.screenshot({ path: "output/prompt07/limit.png" });
  await button(page, "Confirm buy").click();
  expect(await snapshot(page)).toMatchObject({ cash: 0, volume: 5000, heat: 50 });
  await expect(button(page, "Max Buy Cocaine")).toBeDisabled();
  await expect(row.locator(".order-limit")).toContainText("Max Buy 0");
});
