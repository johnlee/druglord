import { expect, it } from "vitest";
import {
  act,
  balance as b,
  battleView,
  buyLimits,
  canRetire,
  capacity,
  difficulties,
  effect,
  incident,
  live,
  market,
  newGame,
  rescue,
  setup,
  step,
  timingZones,
  tradeHeat,
  type Game,
  victoryCash,
  worth,
} from "../src/engine";
import { decode } from "../src/schema";

const restore = (g: Game) => decode(JSON.parse(JSON.stringify(g)));
it("counts turns from zero, opens retirement at 500 and awards the hidden perk only past 1,000", () => {
  let g = newGame("long-haul");
  expect(g.day - 1).toBe(0);
  g.day = 500;
  g.cash = 100000;
  expect(act(g, { type: "retire" })).toEqual(g);
  step(g, { type: "hospital" });
  expect(g.day).toBe(501);
  expect(canRetire(restore(g))).toBe(true);
  expect(act(g, { type: "retire" }).ending).toBeTruthy();
  g.day = 1000;
  step(g, { type: "hospital" });
  expect(g.milestones).not.toContain("Legendary");
  const chance = rescue(g).chance;
  step(g, { type: "hospital" });
  g = restore(g);
  expect(g.legendary).toBe(true);
  expect(rescue(g).chance).toBe(chance + 5);
  step(g, { type: "continue" });
  g = restore(g);
  step(g, { type: "hospital" });
  expect(g.legendary).toBe(false);
  expect(g.timeline.filter((x) => x.title === "Legendary")).toHaveLength(1);
  expect(rescue(g).chance).toBe(chance + 5);
  g.cooldown = 1;
  expect(rescue(g).chance).toBe(0);
});
it.each(difficulties)(
  "preserves earned retirement, rank, remaining stock and prices in %s",
  (difficulty) => {
    const g = newGame("earlier", difficulty);
    g.rank = 3;
    g.day = 250;
    step(g, { type: "buy", id: 0, qty: 2 });
    const raw = { ...g, legacyRetirement: undefined, legendary: true, milestones: ["Legendary"] };
    const saved = restore(decode(raw));
    expect(saved).toMatchObject({
      rank: 3,
      difficulty,
      inventory: g.inventory,
      xp: g.xp,
      prices: g.prices,
      stock: g.stock,
      cash: g.cash,
      bank: g.bank,
      legendary: false,
    });
    expect(saved.milestones).not.toContain("Legendary");
    expect(act(saved, { type: "retire" }).ending).toBeTruthy();
    const early = decode({ ...raw, day: 249, milestones: [], legendary: false });
    step(early, { type: "hospital" });
    expect(canRetire(restore(early))).toBe(false);
    const veteran = decode({ ...raw, day: 1002 });
    expect(veteran.legendary).toBe(true);
    expect(restore(veteran).milestones.filter((m) => m === "Legendary")).toHaveLength(1);
    step(saved, { type: "hospital" });
    expect(saved.stock.some((q) => q >= 250)).toBe(true);
  },
);
it("samples all five inclusive stock ranges and applies both local news effects", () => {
  expect(b.stock).toEqual([
    [14, 35],
    [30, 75],
    [75, 250],
    [250, 1000],
    [1000, 5000],
  ]);
  for (const [rank, [low, high]] of b.stock.entries()) {
    const g = newGame("stock");
    g.rank = rank;
    const directions = new Set<number>();
    for (let day = 2; day <= 60; day++) {
      g.day = day;
      market(g);
      // Reuse the day's stock stream in another city for an unaffected comparison.
      const baseline = structuredClone(g);
      baseline.city = 1;
      market(baseline);
      const local = live(g).filter((e) => e.city === g.city);
      g.stock.forEach((q, id) => {
        const event = local.find((e) => e.good === id);
        if (!event) {
          expect(q).toBeGreaterThanOrEqual(low);
          expect(q).toBeLessThanOrEqual(high);
        } else {
          directions.add(Math.sign(event.scale));
          if (!live(baseline).some((e) => e.city === 1 && e.good === id)) {
            const original = baseline.stock[id];
            const units = Math.max(1, Math.round(original * Math.abs(effect(event, day)) * 0.66));
            expect(q).toEqual(Math.max(2, original - Math.sign(event.scale) * units));
          }
        }
      });
    }
    expect(directions.size).toBe(2);
  }
});
it("enforces the smallest Max Buy limit, including ties and zero", () => {
  for (const [cash, space, stock] of [
    [1, 5, 6],
    [5, 2, 6],
    [6, 5, 3],
    [4, 4, 4],
    [0, 0, 0],
  ]) {
    const g = newGame("order");
    g.cash = cash * g.prices[0];
    g.inventory[1] = g.capacity - space;
    g.stock[0] = stock;
    const max = Math.min(cash, space, stock);
    expect(buyLimits(g, 0)).toEqual({ cash, space, stock, max });
    expect(act(g, { type: "buy", id: 0, qty: max + 1 }).cash).toBe(g.cash);
    if (max) step(g, { type: "buy", id: 0, qty: max });
    expect(g.inventory[0]).toBe(max);
    expect(buyLimits(g, 0).max).toBe(0);
  }
});
it("charges cumulative heat across split orders, reloads, promotion and sales", () => {
  for (const city of [0, 2]) {
    const g = newGame("large");
    g.city = city;
    g.visited = [city];
    g.rank = 3;
    g.day = 500;
    g.repayments = 10;
    g.xp = 4299;
    g.cash = 1e8;
    capacity(g);
    market(g);
    g.stock[0] = 5000;
    const expected = tradeHeat(g, 5000);
    expect(expected).toBeGreaterThanOrEqual(50);
    const bulk = act(g, { type: "buy", qty: 5000, id: 0 });
    step(g, { type: "buy", qty: 1, id: 0 });
    const split = restore(g);
    for (const qty of [7, 121, 2555, 2316]) step(split, { type: "buy", qty, id: 0 });
    expect(split.heat).toBe(expected);
    expect(split).toMatchObject({
      rank: 4,
      volume: 5000,
      heat: bulk.heat,
      cash: bulk.cash,
      xp: bulk.xp,
    });
    const final = tradeHeat(split, 5000);
    step(split, { type: "sell", qty: 5000, id: 0 });
    expect(split.heat).toBe(final);
    step(split, { type: "hospital" });
    expect(split.volume).toBe(0);
  }
});
for (const [rank, base] of [75, 125, 200, 325, 500].entries())
  it("locks modes immediately and awards one rank " + rank + " victory bonus", () => {
    const g = newGame("prize");
    g.rank = rank;
    g.encounter = { ...incident(g, "gang"), travelRank: rank, danger: 5 + rank };
    const timed = restore(act(g, { type: "enterTiming" }));
    expect(timed.rng).toBe(g.rng);
    expect(act(timed, { type: "choice", id: 1 })).toEqual(timed);
    expect(act(timed, { type: "enterScene" })).toEqual(timed);
    expect(() => decode({ ...timed, encounter: { ...timed.encounter, scene: setup(g) } })).toThrow();
    const street = restore(act(g, { type: "enterScene" }));
    expect(act(street, { type: "enterTiming" })).toEqual(street);
    expect(victoryCash(g, "street")).toBe(2 * base);
    const win = {
      type: "finishScene",
      result: "Victory",
      key: street.encounter!.scene!.key,
      hp: g.health,
      crew: {},
    } as const;
    for (const result of ["Conceded", "Escape"] as const)
      expect(act(street, { ...win, result }).cash).toBeLessThanOrEqual(g.cash);
    const cleared = restore(act(street, win));
    expect(cleared.cash).toBe(g.cash + 2 * base);
    expect(cleared.timeline.at(-1)?.wealth).toBe(worth(cleared));
    expect(act(cleared, win)).toEqual(cleared);
    for (const trial of [street, timed]) {
      for (let round = 1; trial.encounter && round <= 3; round++) {
        expect(battleView(trial).round).toBe(round);
        step(trial, {
          type: "battle",
          move: "Strike",
          round,
          marks: [timingZones(trial, "Strike")[0].center],
        });
      }
      expect(trial.cash).toBe(g.cash + base);
      expect(trial.timeline.at(-1)?.wealth).toBe(worth(trial));
      expect(trial.outcome?.title).toBe("Victory");
      step(trial, { type: "ack" });
      expect(act(restore(trial), win)).toEqual(trial);
    }
    expect(act(g, { type: "choice", id: 1 }).cash).toBeLessThanOrEqual(g.cash);
  });
