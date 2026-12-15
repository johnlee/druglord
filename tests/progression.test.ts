import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { decode } from "../src/schema";
import {
  cities,
  goods,
  newGame,
  step,
  capacity,
  earned,
  availableCredit,
  credit,
  incident,
  difficulties,
  market,
  trendWindows,
  travel,
  type Game,
} from "../src/engine";
import { communities, substances, places, reviewDate } from "../src/education/history";
const restore = (g: Game) => decode(JSON.parse(JSON.stringify(g)));
it("prices every tier, independent rank floor and separate bonuses", () => {
  const g = newGame("credit");
  for (const [i, limit] of [
    6000, 10000, 15000, 20000, 30000, 50000, 100000, 200000, 400000, 800000, 1000000,
  ].entries()) {
    g.rank = [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 4][i];
    g.repayments = i;
    capacity(g);
    expect(earned(g).count).toBe(i);
    expect(g.capacity).toBe([50, 100, 150, 200, 250, 300, 500, 1000, 2500, 5000, 10000][i]);
    expect(credit(g)).toBe(limit);
  }
  g.npcs[0].hired = true;
  g.assets[0] = 1;
  capacity(g);
  expect(g.capacity).toBe(10012);
  step(g, { type: "borrow", qty: 1000000 });
  expect(g.debt).toBe(1000000);
  step(g, { type: "borrow", qty: 1 });
  expect(g.debt).toBe(1000000);
  g.debt++;
  expect(availableCredit(g)).toBe(0);
  g.repayments = 0;
  for (const [rank, limit] of [6000, 15000, 35000, 75000, 150000].entries()) {
    g.rank = rank;
    expect(credit(g)).toBe(limit);
  }
});
it("counts only aged balances once through Assets or a collector", () => {
  let g = newGame("borrow");
  g.cash = 100000;
  step(g, { type: "borrow", qty: 1 });
  step(g, { type: "repay", qty: 1 });
  expect(g.repayments).toBe(0);
  g.debt = 300;
  step(g, { type: "repay", qty: 300 });
  expect(g.repayments).toBe(0);
  step(g, { type: "borrow", qty: 400 });
  step(g, { type: "hospital" });
  step(g, { type: "repay", qty: 100 });
  expect(g.repayments).toBe(0);
  g = restore(g);
  const xp = g.xp;
  step(g, { type: "repay", qty: g.debt });
  expect(restore(g)).toMatchObject({ repayments: 1, capacity: 100, xp });
  step(g, { type: "borrow", qty: 20 });
  step(g, { type: "hospital" });
  g.collection = { due: g.day, stage: 0 };
  g.encounter = incident(g, "collector");
  g = restore(g);
  step(g, { type: "choice", id: 0 });
  step(g, { type: "ack" });
  expect(restore(g)).toMatchObject({ repayments: 2, capacity: 150, debt: 0 });
});
it("carries seven payments through two promotions without depositing cash", () => {
  let g = newGame("seven");
  g.day = 8;
  g.repayments = 7;
  capacity(g);
  for (const [xp, tier] of [
    [0, 5],
    [200, 6],
    [900, 7],
  ]) {
    g.xp = xp;
    step(g, { type: "deposit", qty: 1 });
    g = restore(g);
    expect(earned(g).count).toBe(tier);
    expect(g.bank + g.cash).toBe(5000);
  }
});
it("preserves earned ranks, quotes and even 52 legacy units", () => {
  const g = newGame("old");
  g.rank = 4;
  g.xp = 351;
  g.inventory[1] = 52;
  g.capacity = 52;
  const old = decode({
    ...g,
    repayments: undefined,
    trends: undefined,
    visits: undefined,
    rested: undefined,
  });
  expect(restore(old)).toMatchObject({
    inventory: g.inventory,
    rank: 4,
    xp: 351,
    history: g.history,
    capacity: 50,
  });
  expect(credit(old)).toBe(150000);
});
for (const [d, difficulty] of difficulties.entries()) {
  const thresholds = [
    [170, 765, 1913, 3655],
    [200, 900, 2250, 4300],
    [220, 990, 2475, 4730],
    [240, 1080, 2700, 5160],
  ][d];
  const minimum = [460, 470, 480, 480][d];
  it(difficulty + " checks both sides of every threshold with turns first", () => {
    for (const [rank, xp] of thresholds.entries()) {
      let g = newGame("xp", difficulty);
      g.day = minimum + 1;
      g.rank = rank;
      g.xp = xp - 1;
      step(g, { type: "deposit", qty: 1 });
      expect(g.rank).toBe(rank);
      g = restore(g);
      g.xp++;
      step(g, { type: "deposit", qty: 1 });
      expect(g.rank).toBe(rank + 1);
    }
  });
  it(difficulty + " banks XP and payments through a two-day trip", () => {
    let g = newGame("trip", difficulty);
    g.day = minimum - 1;
    g.rank = 3;
    g.repayments = 10;
    g.cash = 50000;
    g.xp = 6000;
    capacity(g);
    if (d >= 2) {
      g.day = 201;
      step(g, { type: "deposit", qty: 1 });
      expect(g.rank).toBe(3);
      g.day = minimum - 1;
    }
    const id = cities.findIndex((c, i) => c.rank <= 3 && travel(g, i).days === 2);
    step(g, { type: "travel", id });
    g = restore(g);
    expect(g.day).toBe(minimum);
    expect(earned(g).count).toBe(9);
    step(g, { type: "advance" });
    expect(g.day).toBe(minimum + 1);
    expect(restore(g)).toMatchObject({ rank: 4, capacity: 10000 });
    expect(credit(g)).toBe(1000000);
  });
}
it("advances distinct trends in every city and reproduces all conflict outcomes", () => {
  const outcomes = new Set<string>();
  for (let i = 0; i < 90; i++) {
    const g = newGame("trend" + i);
    expect(new Set(g.trends.map((t) => t.index)).size).toBe(120);
    const t = g.trends.find((t) => t.index >= 897)!;
    const up = t.up;
    const rng = g.rng;
    g.events = [
      {
        city: 39,
        good: t.index % 23,
        scale: up ? 0.2 : -0.2,
        duration: 3,
        curve: 1,
        start: 1,
        cause: "example",
        baseline: 100,
      },
    ];
    g.day++;
    trendWindows(g);
    expect(t.age).toBe(2);
    g.events[0].scale *= -1;
    g.day++;
    trendWindows(g);
    expect(t.paused).toBe(true);
    expect(t.age).toBe(2);
    const copy = restore(g);
    for (const x of [g, copy]) {
      x.day++;
      market(x);
    }
    expect(g.trends).toEqual(copy.trends);
    expect(g.prices).toEqual(copy.prices);
    expect(g.rng).toBe(rng);
    if (!g.trends.includes(t)) {
      outcomes.add("end");
      expect(g.rested.some((r) => r.index === t.index)).toBe(true);
    } else if (up === t.up) {
      outcomes.add("resume");
      expect(t.age).toBe(3);
    } else {
      outcomes.add("reverse");
      expect(t.age).toBe(1);
    }
  }
  expect(outcomes.size).toBe(3);
});
it("bundles the reviewed archive and records every source", () => {
  expect(places.map((a) => a.name)).toEqual(cities.map((c) => c.name));
  expect(substances.map((a) => a.name)).toEqual(goods);
  expect(communities.length).toBeGreaterThanOrEqual(15);
  for (const p of places) expect(new Set(p.facts).size).toBe(5);
  const docs = readFileSync("docs/EDUCATIONAL_SOURCES.md", "utf8");
  expect(reviewDate).toBe("14 Dec 2026");
  for (const a of [...places, ...substances, ...communities]) {
    expect(a.sources.length).toBeGreaterThan(0);
    for (const s of a.sources) {
      expect(new URL(s.url).protocol).toBe("https:");
      expect(docs).toContain(s.url);
      expect(s.title && s.org).toBeTruthy();
    }
  }
});
it("limits an eligible arrival to one news check and preserves failed matches", () => {
  const kinds = new Set<string>();
  for (const diff of difficulties) {
    for (let i = 0; i < 120; i++) {
      const g = newGame("one-roll" + i, diff);
      g.day++;
      g.citySince = g.day;
      const checks: string[] = [];
      market(g, false, 5, (kind, pass, created) => {
        checks.push(kind);
        kinds.add(kind + pass);
        if (!pass) expect(created).toBe(false);
      });
      expect(checks.length).toBeLessThanOrEqual(1);
    }
  }
  expect(kinds.size).toBe(4);
});
it("keeps expired trends out for seven days and rejects bad trend saves", () => {
  const g = newGame("cooldown");
  const gone = g.trends[0];
  gone.age = gone.length;
  for (let i = 0; i < 7; i++) {
    g.day++;
    market(g);
    expect(g.trends.some((t) => t.index === gone.index)).toBe(false);
    expect(g.rested.some((t) => t.index === gone.index)).toBe(true);
  }
  g.day++;
  market(g);
  expect(g.rested.some((t) => t.index === gone.index)).toBe(false);
  const bad = restore(g);
  bad.trends[0] = bad.trends[1];
  expect(() => decode(bad)).toThrow();
  expect(() => decode({ ...g, repayments: -1 })).toThrow();
});
