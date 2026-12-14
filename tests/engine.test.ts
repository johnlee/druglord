import { it, expect, describe } from "vitest";
import {
  act,
  step,
  newGame,
  valid,
  worth,
  used,
  level,
  skills,
  sellPrice,
  travel,
  cities,
  goals,
  modes,
  nextXP,
} from "../src/engine";
import { encounter, legal } from "../src/engine/events";
describe("campaign", () => {
  it("replays an identical seed and action sequence", () => {
    const play = (seed: string) => {
      const g = newGame(seed);
      while (!g.ending) {
        expect(valid(JSON.parse(JSON.stringify(g)))).toBe(true);
        step(
          g,
          g.encounter ? { type: "choice", id: g.encounter.choices.length - 1 } : { type: "advance" },
        );
      }
      return g;
    };
    expect(play("noise")).toEqual(play("noise"));
    expect(play("other").prices).not.toEqual(play("noise").prices);
  });
  it("rejects malformed data", () => {
    const g = newGame("schema");
    expect(valid(g)).toBe(true);
    for (const change of [
      { cash: NaN },
      { rank: 20 },
      { prices: [] },
      { history: [{}] },
      { npcs: [null] },
      { factions: undefined },
      { version: 2 },
      { day: 99 },
      { inventory: [-1] },
      { city: 40 },
      { encounter: {} },
    ])
      expect(valid({ ...g, ...change })).toBe(false);
  });
  it("accounts for stock, spread and quantities without mutating the source", () => {
    const g = newGame("test");
    const x = act(g, { type: "buy", id: 0, qty: 2 });
    expect(used(g)).toBe(0);
    expect(used(x)).toBe(2);
    expect(x.stock[0]).toBe(g.stock[0] - 2);
    const again = act(x, { type: "sell", id: 0, qty: 2 });
    expect(again.cash).toBe(g.cash - 2 * (g.prices[0] - sellPrice(g, 0)));
    expect(again.cash).toBeLessThan(g.cash);
    for (const qty of [-1, 0, 0.5, 1e4, NaN])
      expect(act(g, { type: "buy", id: 1, qty }).cash).toBe(g.cash);
  });
  it("covers bank transfers, loans, assets and specialist wages", () => {
    const g = newGame("crew"),
      initial = worth(g);
    step(g, { type: "deposit", qty: 100 });
    step(g, { type: "borrow", qty: 800 });
    step(g, { type: "asset", id: 0 });
    expect(worth(g)).toBe(initial);
    step(g, { type: "hire", id: 0 });
    expect(worth(g)).toBe(initial - g.npcs[0].wage * 3);
    expect(level(g, skills.indexOf(g.npcs[0].skill))).toBe(1);
    const saved = JSON.parse(JSON.stringify(g));
    expect(valid(saved)).toBe(true);
    step(saved, { type: "dismiss", id: 0 });
    expect(saved.npcs[0].history).toHaveLength(2);
  });
  it("gates cities, promotes and simulates factions during journeys", () => {
    const g = newGame("world");
    step(g, { type: "travel", id: 1 });
    expect(g.city).toBe(0);
    g.xp = nextXP(g) - 6;
    step(g, { type: "buy", id: 0, qty: 1 });
    expect(g.rank).toBe(1);
    expect(g.points).toBe(2);
    const before = structuredClone(g.factions);
    const days = travel(g, 1).days;
    step(g, { type: "travel", id: 1 });
    expect(g.city).toBe(1);
    expect(g.day).toBe(1 + days);
    expect(g.factions).not.toEqual(before);
    expect(cities).toHaveLength(40);
  });
  it("handles choices, follow-ups and legal records", () => {
    const g = newGame("story");
    g.encounter = encounter(g, 0, 0);
    step(g, { type: "advance" });
    expect(g.day).toBe(1);
    step(g, { type: "choice", id: 1 });
    expect(g.encounter).toBeTruthy();
    step(g, { type: "choice", id: 0 });
    expect(g.impact).toBe(8);
    g.due = [{ day: 2, event: legal + 1, npc: 0 }];
    step(g, { type: "advance" });
    expect(g.encounter?.id).toBe(legal + 1);
    step(g, { type: "choice", id: 0 });
    expect(g.impact).toBe(16);
    g.encounter = encounter(g, legal, 0);
    step(g, { type: "choice", id: 0 });
    expect(g.crimes).toHaveLength(1);
  });
  it("resolves five modes, retirement, death and insolvency", () => {
    for (const mode of modes) {
      const g = newGame("mode", mode, "Easy", [goals[0]]);
      g.day = g.limit || 500;
      step(g, { type: g.limit ? "advance" : "retire" });
      expect(g.ending).toMatch(/Victory/);
      expect(act(g, { type: "advance" })).toEqual(g);
    }
    const g = newGame("fall");
    expect(act(g, { type: "retire" }).ending).toBe("Retired");
    expect(act({ ...g, health: 0 }, { type: "advance" }).ending).toMatch(/Health/);
    expect(act({ ...g, debt: 25000 }, { type: "advance" }).ending).toMatch(/Bankruptcy/);
  });
});
it("allows every city after promotion and clears local quote history", () => {
  const g = newGame("cities", "Sandbox");
  g.rank = 4;
  for (let id = 1; id < cities.length; id++) {
    const x = act(g, { type: "travel", id });
    expect(x.city).toBe(id);
    expect(x.history.every((h) => h.length === x.day - 1)).toBe(true);
    expect(valid(x)).toBe(true);
  }
});
it("keeps faction support local and caps it once per day", () => {
  const g = newGame("factions");
  const before = g.factions[0].relation;
  step(g, { type: "support", id: 0 });
  step(g, { type: "support", id: 0 });
  expect(g.factions[0].relation).toBe(before + 8);
  expect(g.influence).toBe(2);
});
it("handles legal forfeiture, imprisonment, and crew collapse", () => {
  const g = newGame("prison", "Hardcore", "Extreme");
  step(g, { type: "asset", id: 0 });
  g.inventory[0] = g.capacity;
  g.heat = 100;
  g.arrests = 2;
  g.encounter = encounter(g, legal, 0);
  step(g, { type: "choice", id: 1 });
  expect(g.ending).toMatch(/imprisonment/);
  expect(g.assets[0]).toBe(false);
  expect(used(g)).toBe(g.capacity);
  expect(valid(g)).toBe(true);
  const y = newGame("team");
  for (const n of y.npcs.filter((n) => n.rank === 0)) {
    n.hired = true;
    n.loyalty = 0;
  }
  step(y, { type: "advance" });
  expect(y.ending).toMatch(/collapsed/);
});
it("offers story-specific actions and protects mandatory outcomes", () => {
  const g = newGame("people");
  g.encounter = encounter(g, 0, 0);
  step(g, { type: "choice", id: 2 });
  expect(g.impact).toBe(6);
  expect(g.health).toBe(95);
  g.day = g.limit;
  for (const n of g.npcs) {
    n.hired = true;
    n.loyalty = 0;
  }
  step(g, { type: "advance" });
  expect(g.ending).toContain("collapsed");
});
