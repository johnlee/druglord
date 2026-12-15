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
  cities,
  live,
  effect,
  quoteHistory,
  priceRange,
  usualPrice,
  difficulties,
  offset,
  tiers,
  tier,
  goods,
  maxBuy,
  sellPrice,
  travel,
  newsRoute,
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
it("keeps existing stories and ordinary prices synchronized through arrival and rollover", () => {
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
  // A different city and rank can now redirect new stories. Previously posted
  // stories and all other quotes still follow the same calendar.
  expect(stay.history[0]).toEqual(g.history[0]);
  const fresh = new Set(
    [...g.events, ...stay.events].filter((e) => e.start > 1).map((e) => offset(e.city, e.good)),
  );
  for (let i = 1; i < g.history.length; i++) {
    const unchanged = (row: number[]) => row.filter((_, j) => !fresh.has(j));
    expect(unchanged(stay.history[i])).toEqual(unchanged(g.history[i]));
  }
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
  expect(l.interest).toBe(0);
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
  expect(migrated.encounter).toMatchObject({ loss: 50, title: e.title });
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

it("carries fractional interest through save and clears it on full repayment", () => {
  const g = newGame("loan");
  step(g, { type: "borrow", qty: 1000 });
  for (let i = 0; i < 3; i++) step(g, { type: "hospital" });
  expect(g.debt).toBe(1000);
  const saved = decode(JSON.parse(JSON.stringify(g)));
  expect(ledger(saved).interest).toBe(1);
  expect(ledger(saved).interest).toBe(1);
  step(saved, { type: "hospital" });
  expect(saved.debt).toBe(1001);
  expect(saved.interestRemainder).toBe(1110000);
  step(saved, { type: "repay", qty: 1001 });
  expect(saved.interestRemainder).toBe(0);
  expect(() => decode({ ...g, interestRemainder: 3650000 })).toThrow();
});
it("uses savings before debt and limits voluntary borrowing only", () => {
  const g = newGame("shortfall");
  g.cash = 0;
  g.bank = 10;
  g.debt = b.loan;
  g.prison = 1;
  step(g, { type: "advance" });
  expect(g).toMatchObject({ bank: 0, cash: 0, debt: 6160, ending: null });
  step(g, { type: "borrow", qty: 1 });
  expect(g.cash).toBe(0);
  expect(ledger({ ...g, debt: 1e6 }).interest).toBe(90);
});
it("scales living costs and fares independently of wealth, with symmetric city links", () => {
  const g = newGame("estimates");
  expect([0, 14, 22, 31].map((city) => ledger({ ...g, city, rank: 4, cash: 1e9 }).overhead)).toEqual([
    169, 133, 70, 27,
  ]);
  expect(travel(g, 14)).toMatchObject({ km: 5570, cost: 718, days: 1 });
  expect(travel(g, 36)).toMatchObject({ km: 15989, cost: 2061, days: 2 });
  for (const [city, c] of cities.entries()) {
    expect(c.expense).toBeGreaterThan(0);
    for (let i = city + 1; i < cities.length; i++) {
      const route = travel({ ...g, city }, i);
      expect(route.cost).toBeGreaterThan(0);
      expect(route).toEqual(travel({ ...g, city: i }, city));
    }
  }
  expect(g.npcs.slice(0, 5).map((n) => n.wage)).toEqual([43, 54, 70, 100, 110]);
  expect(holding(g, 5).net).toBe(12);
  expect(b.work).toBe(306);
  expect(b.hospital).toBe(530);
});

it("opens with both directions, paired markets and four cities at starting rank", () => {
  const directions = new Set();
  for (let i = 0; i < 40; i++) {
    const g = newGame("opening-news-" + i);
    const opening = live(g);
    expect(opening).toHaveLength(6);
    expect(opening.filter((e) => e.scale > 0)).toHaveLength(3);
    const starter = opening.filter((e) => cities[e.city].rank === 0);
    expect(starter).toHaveLength(4);
    expect(starter.filter((e) => e.scale > 0)).toHaveLength(2);
    const local = opening.find((e) => e.city === g.city)!;
    directions.add(Math.sign(local.scale));
    expect(starter.some((e) => e.good === local.good && e.scale * local.scale < 0)).toBe(true);
    expect(g.prices[local.good] * Math.sign(local.scale)).toBeGreaterThan(
      local.baseline * Math.sign(local.scale),
    );
    // Daily stock is generated independently of city, before any local event.
    const other = {
      ...g,
      city: cities.findIndex((_, id) => !opening.some((e) => e.city === id)),
      events: [],
      history: [],
    };
    market(other);
    expect((g.stock[local.good] - other.stock[local.good]) * Math.sign(local.scale)).toBeLessThan(0);
  }
  expect(directions.size).toBe(2);
});

it("keeps live news mixed, prices on the right side of baseline and random streams separate", () => {
  const g = newGame("cycle");
  const rng = g.rng;
  const causes = new Set();
  let quiet = 0;
  for (let day = 1; day <= 120; day++) {
    if (day > 1) {
      g.day++;
      market(g);
    }
    const events = live(g);
    if (events.every((e) => e.start !== day)) quiet++;
    const markets = events.map((e) => offset(e.city, e.good));
    expect(new Set(markets).size).toBe(events.length);
    expect(events.filter((e) => e.city === g.city).length).toBeLessThanOrEqual(2);
    const remote = events.filter((e) => e.city !== g.city);
    for (const city of new Set(remote.map((e) => e.city))) {
      const stories = remote.filter((e) => e.city === city);
      expect(stories.length).toBeLessThanOrEqual(2);
      // Only a matched shortage may share an already busy destination.
      const extra = stories[1];
      if (extra && extra.start === day) {
        expect(extra.scale).toBeGreaterThan(0);
        expect(newsRoute(g, city, extra.duration).reachable).toBe(true);
        expect(events.some((e) => e.city === g.city && e.good === extra.good && e.scale < 0)).toBe(true);
      }
    }
    for (const direction of [-1, 1]) {
      const side = events.filter((e) => Math.sign(e.scale) === direction);
      expect(side.length).toBeGreaterThanOrEqual(3);
      expect(side.some((e) => cities[e.city].rank === 0 && e.start + e.duration > day + 2)).toBe(true);
    }
    for (const e of events) {
      const price = g.history.at(-1)![offset(e.city, e.good)];
      expect((price - e.baseline) * e.scale).toBeGreaterThan(0);
      causes.add(e.cause.split(" · ").at(-1));
    }
  }
  expect(quiet).toBeGreaterThan(0);
  expect(causes.size).toBeGreaterThan(45);
  expect(g.rng).toEqual(rng);
  expect(decode(JSON.parse(JSON.stringify(g))).events).toEqual(g.events);
});

it("replenishes a one-sided older news feed only when the day advances", () => {
  const g = newGame("news-restore");
  g.events = g.events.filter((e) => e.scale < 0);
  const restored = decode(JSON.parse(JSON.stringify(g)));
  expect(restored.events).toEqual(g.events);
  step(restored, { type: "rest" });
  expect(live(restored).filter((e) => e.scale > 0).length).toBeGreaterThanOrEqual(3);
});

it("bounds every new buy and resale quote, including the ends of both event curves", () => {
  let checked = 0;
  for (const difficulty of difficulties) {
    const g = newGame("price-limits", difficulty);
    for (let day = 1; day <= 120; day++) {
      if (day > 1) {
        g.day++;
        market(g);
      }
      const quotes = g.history.at(-1)!;
      const affected = new Set(live(g).map((e) => offset(e.city, e.good)));
      for (let i = 0; i < quotes.length; i++) {
        const id = i % goods.length,
          city = Math.floor(i / goods.length);
        const { low, high } = priceRange(id);
        const price = quotes[i];
        const resale = sellPrice(g, id, price);
        if (!(resale >= low && resale < price && price <= high))
          throw Error("Outside price range on day " + day + " for " + city + "/" + id);
        if (
          !affected.has(i) &&
          Math.abs(price - usualPrice(city, id)) > usualPrice(city, id) * 0.17 + 0.5
        )
          throw Error("Ordinary move exceeded the local limit");
        checked++;
      }
    }
  }
  expect(checked).toBe(120 * 40 * 23 * difficulties.length);
});

it("moves whole cities up and down without a headline and reproduces them on restore", () => {
  const g = newGame("independent-cities");
  const quietMoves = new Set<number>();
  const rng = g.rng;
  for (let day = 1; day <= 24; day++) {
    if (day > 1) {
      g.day++;
      market(g);
    }
    const busy = new Set(live(g).map((e) => e.city));
    for (let city = 0; city < cities.length; city++) {
      if (busy.has(city)) continue;
      const change =
        goods.reduce(
          (sum, _, id) => sum + g.history.at(-1)![offset(city, id)] / usualPrice(city, id) - 1,
          0,
        ) / goods.length;
      if (Math.abs(change) > 0.07) quietMoves.add(Math.sign(change));
    }
  }
  expect(quietMoves.size).toBe(2);
  expect(g.rng).toBe(rng);
  const restored = decode(JSON.parse(JSON.stringify(g)));
  g.day++;
  restored.day++;
  market(g);
  market(restored);
  expect(restored.history).toEqual(g.history);
  expect(restored.events).toEqual(g.events);
});

it("uses current cash, rank and a strict arrival deadline for news", () => {
  const g = newGame("fares");
  const city = 14;
  const { cost, days } = travel(g, city);
  expect(newsRoute(g, city, 8)).toMatchObject({ locked: true, reachable: false });
  g.rank = cities[city].rank;
  g.cash = cost - 1;
  g.bank = 10000;
  expect(newsRoute(g, city, 8).reachable).toBe(false);
  g.cash = cost;
  expect(newsRoute(g, city, days).reachable).toBe(false);
  expect(newsRoute(g, city, days + 1).reachable).toBe(true);
  expect(newsRoute({ ...g, cash: 0 }, g.city, 1).reachable).toBe(true);
});

it("redirects both kinds of news to affordable, unlocked destinations", () => {
  const count = (rank: number, cash: number, target: number) => {
    const totals = [0, 0];
    for (let seed = 0; seed < 40; seed++) {
      const g = newGame("routes-" + seed);
      g.rank = rank;
      g.cash = cash;
      for (g.day = 2; g.day <= 24; g.day++) {
        market(g);
        for (const e of live(g)) {
          if (e.city === target && e.start === g.day) totals[Number(e.scale > 0)]++;
        }
      }
    }
    return totals;
  };
  // Compare the same destination across fare and rank cutoffs.
  const g = newGame("fare");
  const fare = travel(g, 5).cost;
  const poor = count(0, fare - 1, 5);
  const funded = count(0, fare, 5);
  const locked = count(0, 5000, 1);
  const open = count(1, 5000, 1);
  for (const sign of [0, 1]) {
    expect(funded[sign]).toBeGreaterThan(poor[sign]);
    expect(open[sign]).toBeGreaterThan(locked[sign]);
  }
});

it("makes both local stories and held shortages more likely without guaranteeing a payout", () => {
  let early = 0,
    late = 0,
    withStock = 0,
    empty = 0,
    gluts = 0;
  for (let seed = 0; seed < 100; seed++) {
    const id = seed % goods.length;
    for (const holding of [false, true]) {
      const g = newGame("stay-" + seed);
      g.cash = 0;
      g.inventory[id] = Number(holding);
      const rng = g.rng;
      let hit = false;
      for (g.day = 2; g.day <= 11; g.day++) {
        market(g);
        for (const e of live(g)) {
          if (e.city !== g.city || e.start !== g.day) continue;
          if (holding && g.day <= 4) early++;
          if (holding && g.day >= 9) late++;
          if (holding && e.scale < 0) gluts++;
          if (e.scale > 0 && e.good === id) hit = true;
        }
      }
      expect(g.rng).toBe(rng);
      if (hit && holding) withStock++;
      if (hit && !holding) empty++;
    }
  }
  expect(gluts).toBeGreaterThan(0);
  expect(late).toBeGreaterThan(early);
  expect(withStock).toBeGreaterThan(empty * 3);
  expect(withStock).toBeGreaterThan(20);
  expect(withStock).toBeLessThan(75);
});

it("resets the stay on arrival, including return visits, and migrates the last arrival once", () => {
  const g = newGame("cities");
  step(g, { type: "travel", id: 5 });
  expect(g.citySince).toBe(2);
  step(g, { type: "hospital" });
  expect(g.citySince).toBe(2);
  step(g, { type: "travel", id: 0 });
  expect(g.city).toBe(0);
  expect(g.citySince).toBe(4);
  const old = JSON.parse(JSON.stringify(g));
  delete old.citySince;
  const restored = decode({ game: old });
  expect(restored).toEqual(g);
  expect(() => decode({ ...g, citySince: g.day + 1 })).toThrow();
  expect(() => decode({ ...g, citySince: 0 })).toThrow();
  for (let i = 0; i < 10; i++) {
    g.day++;
    restored.day++;
    market(g);
    market(restored);
  }
  expect(restored).toEqual(g);
});

it("gives one inventory preference per story and never stacks effects on a local product", () => {
  const g = newGame("quantity");
  const bulk = structuredClone(g);
  g.inventory[8] = 1;
  bulk.inventory[8] = 24;
  let lastEnd = 0;
  for (let day = 2; day < 90; day++) {
    g.day = bulk.day = day;
    market(g);
    market(bulk);
    expect(g.events).toEqual(bulk.events);
    const event = live(g).find((e) => e.city === 0 && e.good === 8 && e.start === day);
    if (event) {
      expect(event.start).toBeGreaterThanOrEqual(lastEnd + 2);
      lastEnd = event.start + event.duration;
    }
  }
  expect(lastEnd).toBeGreaterThan(0);
});
