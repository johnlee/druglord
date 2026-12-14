import { it, expect } from "vitest";
import {
  newGame,
  step,
  act,
  incident,
  options,
  assets,
  ledger,
  market,
  holding,
  balance as b,
  live,
  effect,
  quoteHistory,
  offset,
  tiers,
  tier,
  goods,
  maxBuy,
  sellPrice,
  travel,
  ratings,
} from "../src/engine";
import { decode } from "../src/schema";

it("holds quotes intraday, limits orders, rejects remote trades and clears basis", () => {
  const g = newGame("intraday");
  expect(new Set(goods.map((_, i) => tiers[tier(i)])).size).toBe(5);
  const before = structuredClone(g);
  for (const type of ["buy", "sell"] as const) step(g, { type, city: 5, id: 0, qty: 2 });
  expect(g.cash).toBe(before.cash);
  expect(maxBuy(g, 0)).toBe(Math.min(g.stock[0], Math.floor(g.cash / g.prices[0])));
  g.stock[0] = 2;
  expect(maxBuy(g, 0)).toBe(2);
  g.inventory[1] = 31;
  expect(maxBuy(g, 0)).toBe(1);
  step(g, { type: "buy", id: 0, qty: 1 });
  step(g, { type: "sell", id: 0, qty: 1 });
  expect(g.basis[0]).toBe(0);
  expect(g.history).toEqual(before.history);
  expect(g.events).toEqual(before.events);
  expect(g.rng).toBe(before.rng);
});
it("carries weighted costs across cities and partial sales without manufacturing unknown costs", () => {
  const g = newGame("cities");
  step(g, { type: "buy", id: 18, qty: 3 });
  const first = g.prices[18];
  step(g, { type: "travel", id: 5 });
  expect(g.city).toBe(5);
  expect(g.encounter).toBeNull();
  step(g, { type: "buy", id: 18, qty: 2 });
  const average = (first * 3 + g.prices[18] * 2) / 5;
  expect(g.basis[18]).toBe(average);
  const cash = g.cash;
  step(g, { type: "sell", id: 18, qty: 4 });
  expect(g.basis[18]).toBe(average);
  expect(g.cash - cash).toBe(4 * sellPrice(g, 18));
  g.basis[18] = 0;
  step(g, { type: "buy", id: 18, qty: 1 });
  expect(g.basis[18]).toBe(0);
});
it("keeps all markets synchronized through arrival, event decay and rollover", () => {
  const g = newGame("panorama");
  const stay = structuredClone(g);
  const event = live(g).find((e) => e.city !== 0)!;
  const days = travel(g, event.city).days;
  g.rank = 4;
  g.capacity += 20;
  for (let i = 0; i < days; i++) {
    step(g, i ? { type: "advance" } : { type: "travel", id: event.city });
    step(stay, { type: "hospital" });
  }
  expect(g.city).toBe(event.city);
  expect(g.prices[event.good]).toBe(stay.history.at(-1)![offset(event.city, event.good)]);
  expect(Math.abs(effect(event, g.day))).toBeLessThan(Math.abs(event.scale));
  expect(live(g)).toContain(event);
  expect(stay.history).toEqual(g.history);
  while (stay.day < 30) {
    stay.day++;
    market(stay);
  }
  const day2 = stay.history[1];
  expect(stay.history).toHaveLength(30);
  stay.day++;
  market(stay);
  expect(stay.history[0]).toEqual(day2);
  expect(stay.history.flat().length).toBe(27600);
  expect(decode(JSON.parse(JSON.stringify(stay)))).toEqual(stay);
});
it("books portfolio upgrades, interest and operating costs once", () => {
  const g = newGame("income");
  expect(assets).toHaveLength(25);
  step(g, { type: "borrow", qty: 1000 });
  for (const type of ["asset", "asset", "improve"] as const) step(g, { type, id: 5 });
  expect(holding(g, 5)).toMatchObject({ level: 1, qty: 2 });
  const l = ledger(g);
  expect(l.income).toBe(2 * holding(g, 5).income);
  expect(l.interest).toBe(Math.ceil(g.debt * b.interest));
  const cash = g.cash,
    debt = g.debt;
  step(g, { type: "advance" });
  expect(g.cash).toBe(cash + l.net + l.interest);
  expect(g.debt).toBe(debt + l.interest);
  expect(decode(g).cash).toBe(g.cash);
});
for (const kind of ["gang", "police"] as const)
  it("uses rank, availability and resilience for " + kind, () => {
    const g = newGame("crew");
    g.encounter = incident(g, kind);
    const solo = options(g).choices[1];
    g.rank = 3;
    g.capacity += 15;
    const promoted = options(g).choices[1];
    expect(promoted.chance).toBeGreaterThan(solo.chance);
    const hire = options(g).choices[2];
    expect(hire.chance).toBeGreaterThan(promoted.chance);
    const hired = act(g, { type: "choice", id: 2 });
    expect(hired.encounter).toBeNull();
    expect(hired.stats.hires).toBe(1);
    expect(hired.npcs.some((n) => n.hired && n.id === hire.hire!.id)).toBe(true);
    for (let i = 0; i < 8; i++) g.npcs[i].hired = true;
    const crew = options(g).choices[1];
    expect(crew.chance).toBeGreaterThan(promoted.chance);
    expect(crew.injury).toBeLessThan(promoted.injury);
    expect(crew.damage).toBeLessThan(promoted.damage);
    g.npcs[0].detained = 1;
    expect(ratings(g, kind).power).toBeLessThan(crew.power);
  });
it("upgrades v2 without backfilling remote history or losing a pending decision", () => {
  const g = newGame("older");
  const e = incident(g, "gang");
  const old = {
    ...g,
    shocks: Array(23).fill(0.1),
    day: 35,
    version: 2,
    equipment: 2,
    assets: [false, true, false, false, false],
    values: g.values.slice(0, 5),
    history: g.prices.map((p) => [100, p]),
    encounter: { ...e, round: 2, loss: 50 },
    npcs: g.npcs.map((n, i) => ({ ...n, portrait: i % 12 })),
  };
  const migrated = decode(old);
  expect(migrated.encounter).toMatchObject({ round: 1, loss: 50, title: e.title });
  expect(migrated.equipment).toBe(2);
  expect(migrated.assets[1]).toBe(1);
  expect(migrated.rng).toBe(old.rng);
  expect(quoteHistory(migrated, 0, 0)).toEqual([100, g.prices[0]]);
  expect(quoteHistory(migrated, 5, 0)).toHaveLength(1);
  expect(new Set(migrated.npcs.map((n) => n.portrait)).size).toBe(18);
  expect(decode(JSON.parse(JSON.stringify(migrated)))).toEqual(migrated);
});
it("keeps distinct live portraits, stable IDs and natural names across seeds", () => {
  const faces = new Set<number>();
  for (let seed = 1; seed <= 50; seed++) {
    const g = newGame("portrait" + seed);
    for (const key of ["portrait", "name", "id"] as const)
      expect(new Set(g.npcs.map((n) => n[key])).size).toBe(g.npcs.length);
    for (const n of g.npcs) {
      expect(n.name).not.toMatch(/\d/);
      faces.add(n.portrait);
    }
  }
  expect(faces.size).toBe(45);
});
