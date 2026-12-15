import { newGame, incident, step, type Game } from "../src/engine";
import { test, expect, type Page } from "@playwright/test";
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).filter({ visible: true });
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
    return requests.filter((req) => req.url.includes("/images/")).length;
  });
  expect(cached).toBe(120);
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
test("Legendary continuation, cancelled retirement, archive and new game", async ({ page }) => {
  const g = newGame("retirement");
  g.day = 249;
  g.prison = 1;
  await restore(page, g);
  await button(page, "Next day").click();
  await resolve(page);
  await expect(page.getByRole("dialog")).toContainText("Legendary");
  await button(page, "Continue Empire").click();
  await button(page, "Career").click();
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
  await page.getByRole("button", { name: /Fight/ }).click();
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
  await button(page, "Buy Cocaine").click();
  await button(page, "Confirm buy").click();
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

for (const kind of ["police", "gang", "collector"] as const)
  test("battle roster, assist and offline run · " + kind, async ({ page, context }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const g = newGame("battle-" + kind);
    const count = kind === "collector" ? 15 : kind === "gang" ? 3 : 1;
    g.rank = 4;
    g.health = 175;
    g.capacity += 20 + count * 4;
    for (const n of g.npcs.slice(0, count)) n.hired = true;
    g.npcs[0].health = 70;
    if (kind === "collector") {
      g.debt = 1000;
      g.collection = { due: 1, stage: 4 };
    }
    g.encounter = incident(g, kind);
    g.rng = 12345;
    await restore(page, g);
    const battle = page.locator("dialog.battle");
    const roster = battle.locator(".battle-roster button");
    await expect(roster).toHaveCount(count);
    for (const [width, height] of [
      [1280, 900],
      [844, 390],
      [390, 844],
      [320, 680],
    ]) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => battle.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await page.waitForTimeout(150);
      await page.screenshot({ path: "output/battle-qa/" + kind + width + ".jpg" });
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await roster.first().click();
    if (count > 1) {
      const picker = page.getByLabel("Choose crew member");
      await picker.selectOption(g.npcs[count - 1].id);
      await expect(battle.locator(".battle-explain p")).toContainText(g.npcs[count - 1].name);
      await picker.selectOption(g.npcs[0].id);
    }
    await page.screenshot({ path: "output/battle-qa/assist-" + kind + ".jpg" });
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
    await page.screenshot({ path: "output/battle-qa/run-" + kind + ".jpg" });
    await tapMarker(page);
    await expect(page.locator("dialog.battle-result h2")).toHaveText("Got away");
    expect(errors).toEqual([]);
  });

test("counterattack locks input and requires another command before confirming", async ({ page }) => {
  const g = newGame("counter");
  g.encounter = incident(g, "gang");
  await restore(page, g);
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
  await page.screenshot({ path: "output/battle-qa/counter.jpg" });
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
  await restore(page, g);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.reload();
  await button(page, "Continue game").click();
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
  await restore(page, g);
  await page.setViewportSize({ width: 320, height: 680 });
  await button(page, "Start Strike").click();
  await expect(page.locator(".timing")).toBeVisible();
  await page.screenshot({ path: "output/battle-qa/strike-mobile.jpg" });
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

test("World news shows both price directions and filters reachable markets offline", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await start(page);
  const cards = page.locator("aside .news");
  await expect(cards).toHaveCount(3);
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

test("the smallest escape target stays visible and playable on a phone offline", async ({
  page,
  context,
}) => {
  const g = newGame("narrow-escape");
  g.rank = 4;
  g.capacity += 20;
  g.health = 175;
  g.debt = 1000;
  g.collection = { due: 1, stage: 0 };
  g.encounter = incident(g, "collector");
  g.encounter.danger = 10;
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
  await page.screenshot({ path: "output/battle-qa/narrow-phone.jpg" });
  await tapMarker(page);
  await expect(page.locator(".timing-steps i[data-hit=true]")).toHaveCount(1);
  await tapMarker(page);
  await expect(page.locator("dialog.battle-result h2")).toHaveText("Got away");
});
