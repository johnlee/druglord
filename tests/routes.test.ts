import { it, expect } from "vitest";
import {
  newGame,
  step,
  live,
  market,
  newsRoute,
  preview,
  travel,
  options,
  setup,
  capacity,
  sellPrice,
} from "../src/engine";
import { decode } from "../src/schema";
import { session } from "../src/corner/session";

it("frequently connects an affordable local surplus to a lasting shortage at starting rank", () => {
  for (const cash of [1000, 5000]) {
    let supply = 0,
      paired = 0;
    for (let i = 0; i < 40; i++) {
      const g = newGame("routes-" + i);
      g.cash = cash;
      for (g.day = 2; g.day <= 31; g.day++) {
        market(g);
        const news = live(g);
        const local = news.filter((e) => e.city === g.city && e.scale < 0);
        if (!local.length) continue;
        supply++;
        if (
          news.some((e) => {
            const r = newsRoute(g, e.city, e.start + e.duration - g.day);
            return (
              !r.local &&
              r.reachable &&
              e.scale > 0 &&
              local.some((s) => s.good === e.good) &&
              g.prices[e.good] + r.cost <= cash
            );
          })
        )
          paired++;
      }
    }
    expect(paired / supply).toBeGreaterThan(cash === 1000 ? 0.55 : 0.75);
    expect(paired).toBeLessThan(supply);
  }
});

it("can offer the return trip on a different product without changing the original pair", () => {
  const g = newGame("routes-6");
  const original = live(g).slice(0, 2);
  const id = original[0].good;
  step(g, { type: "buy", id, qty: 9 });
  step(g, { type: "travel", id: original[1].city });
  expect(live(g)).toEqual(expect.arrayContaining(original));
  expect(sellPrice(g, id)).toBeGreaterThan(g.basis[id]);
  step(g, { type: "sell", id, qty: 9 });
  const supply = live(g).find((e) => e.city === g.city && e.scale < 0)!;
  expect(supply.good).not.toBe(id);
  const home = live(g).find((e) => e.city === 0 && e.scale > 0 && e.good === supply.good)!;
  const { days, cost } = travel(g, 0);
  expect(g.cash).toBeGreaterThanOrEqual(cost + g.prices[home.good]);
  expect(home.start + home.duration).toBeGreaterThan(g.day + days);
  const restored = decode(JSON.parse(JSON.stringify(g)));
  for (const game of [g, restored]) {
    step(game, { type: "buy", id: home.good, qty: 4 });
    step(game, { type: "travel", id: 0 });
    expect(live(game)).toContainEqual(home);
    step(game, { type: "sell", id: home.good, qty: 4 });
  }
  expect(restored).toEqual(g);
  expect(g.cash).toBeGreaterThan(5000);
});

function twoTrips(seed = "frequent-46") {
  const g = newGame(seed);
  for (const id of [5, 0]) {
    expect(preview(g, "travel").travelBonus).toBe(0);
    step(g, { type: "travel", id });
  }
  expect(g.recentArrivals).toEqual([2, 3]);
  return g;
}

it("adds risk only on arrival, caps it, then ages it out across a two-day journey", () => {
  const g = twoTrips("frequent-2");
  for (const [i, id] of [5, 0, 5, 0].entries()) {
    expect(preview(g, "travel")).toMatchObject({
      police: 2,
      gang: 3 + [4, 6, 8, 8][i],
      travelBonus: [4, 6, 8, 8][i],
    });
    expect(preview(g)).toMatchObject({ police: 2, gang: 3, travelBonus: 0 });
    step(g, { type: "travel", id });
  }
  expect(g.recentArrivals).toEqual([4, 5, 6, 7]);
  const h = twoTrips("frequent-2");
  for (let i = 0; i < 4; i++) step(h, { type: "advance" });
  expect(preview(h, "travel").travelBonus).toBe(4);
  expect(preview(h, "travel", 2).gang).toBe(0);
  expect(preview(h, "travel", 1, 0, 2).travelBonus).toBe(0);
  const rng = h.rng;
  step(h, { type: "travel", id: 25 });
  expect(h.rng).toBe(rng);
  expect(h.recentArrivals).toEqual([2, 3]);
  expect(preview(h).travelBonus).toBe(0);
  step(h, { type: "advance" });
  expect(h.recentArrivals).toEqual([3, 9]);
});

it("keeps normal heat draws and collector priority intact", () => {
  // This seed's third draw is 5.88%, inside different bands depending on heat.
  const g = twoTrips();
  for (const [heat, kind] of [
    [0, undefined],
    [20, "gang"],
    [50, "police"],
  ] as const) {
    const h = { ...structuredClone(g), recentArrivals: [], heat };
    step(h, { type: "travel", id: 5 });
    expect(h.encounter?.kind).toBe(kind);
    expect(h.encounter?.travelRank).toBeUndefined();
    const frequent = { ...structuredClone(g), heat };
    step(frequent, { type: "travel", id: 5 });
    if (kind) expect(frequent.encounter).toEqual(h.encounter);
    else expect(frequent.encounter?.travelRank).toBe(0);
  }
  g.debt = 100;
  g.collection = { due: g.day + 1, stage: 0 };
  expect(preview(g, "travel")).toMatchObject({ collector: true, travelBonus: 0, gang: 0 });
  step(g, { type: "travel", id: 5 });
  expect(g.encounter?.kind).toBe("collector");
});

it("scales easy travel rivals by rank, resets the count and restores the same scene", () => {
  let previous = 0;
  for (let rank = 0; rank < 5; rank++) {
    const g = twoTrips();
    g.rank = rank;
    capacity(g);
    step(g, { type: "travel", id: 5 });
    expect(g.encounter).toMatchObject({ kind: "gang", travelRank: rank });
    expect(g.recentArrivals).toEqual([]);
    const choice = options(g).choices[1];
    expect(choice.chance).toBeGreaterThanOrEqual(92);
    expect(choice.loss).toBeLessThanOrEqual(25);
    expect(choice).toMatchObject({ items: 0, staffRisk: 0, injury: 0 });
    const scene = setup(g);
    expect(scene.enemies.length).toBeLessThanOrEqual(2);
    const total = scene.enemies.reduce((a, b) => a + b);
    expect(total).toBeGreaterThan(previous);
    expect(total).toBeLessThanOrEqual(80);
    previous = total;
    step(g, { type: "enterScene" });
    const restored = decode(JSON.parse(JSON.stringify(g)));
    expect(restored.encounter!.scene).toEqual(scene);
    const sim = session(
      scene,
      [],
      () => {},
      () => {},
    );
    for (let i = 0; i < 300 && sim.p.hp === scene.health; i++) sim.tick(1 / 60);
    expect(sim.p.hp).toBe(scene.health - 2);
    step(restored, { type: "finishScene", key: scene.key, result: "Victory", crew: {}, hp: sim.p.hp });
    expect(restored.stats.gang).toBe(1);
    expect(preview(restored, "travel").travelBonus).toBe(0);
  }
});

it("loads pre-tracking careers with no extra risk and rejects invalid arrival and rival data", () => {
  const g = twoTrips();
  const old = { ...g };
  delete old.recentArrivals;
  expect(preview(decode(old), "travel").travelBonus).toBe(0);
  for (const recentArrivals of [[1], [2, 2], [3, 2], [4], [2.5], null, "2"]) {
    expect(() => decode({ ...g, recentArrivals })).toThrow();
  }
  step(g, { type: "travel", id: 5 });
  g.encounter!.travelRank = 4;
  expect(() => decode(g)).toThrow();
});
