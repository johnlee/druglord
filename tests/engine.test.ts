import { it, expect } from "vitest";
import {
  act,
  step,
  incident,
  newGame,
  used,
  worth,
  ledger,
  odds,
  preview,
  rescue,
  strength,
  options,
  balance as b,
  difficulties,
  chapters,
  position,
  travel,
  cities,
  sellPrice,
  quoteHistory,
  maxHealth,
} from "../src/engine";
import { decode } from "../src/schema";
it("keeps the Extreme economy and uses Hard risk for future encounters", () => {
  const old = newGame("extreme-save", "Extreme");
  const restored = decode(JSON.parse(JSON.stringify({ game: old })));
  expect(restored).toEqual(old);
  expect(restored.cash).toBe(b.cash[3]);
  expect(sellPrice(restored, 0, 10000)).toBe(Math.floor(10000 * (1 - b.spread - b.spreadAdjustment[3])));
  const hard = { ...restored, difficulty: "Hard" };
  for (const heat of [0, 50, 100]) {
    restored.heat = hard.heat = heat;
    expect(preview(restored)).toMatchObject(odds(heat, "Hard"));
    for (const kind of ["police", "gang", "collector"] as const)
      expect(incident(restored, kind)).toEqual(incident(hard, kind));
  }
});
it("starts debt-free on every difficulty and preserves outstanding loans on reload", () => {
  for (const difficulty of difficulties) {
    const g = newGame("opening", difficulty);
    expect(g.debt).toBe(0);
    expect(ledger(g).interest).toBe(0);
    expect(worth(g)).toBe(g.cash);
    step(g, { type: "borrow", qty: 1200 });
    expect(decode(JSON.parse(JSON.stringify(g))).debt).toBe(1200);
  }
});
it("replays the stream through round trips, including encounters", () => {
  function play(reload: boolean) {
    let g = newGame("repeat");
    for (let i = 0; i < 300; i++) {
      if (reload) g = decode(JSON.parse(JSON.stringify(g)));
      step(
        g,
        g.encounter
          ? { type: "choice", id: g.health > 90 ? 1 : 0 }
          : g.report
            ? { type: "ack" }
            : g.legendary
              ? { type: "continue" }
              : { type: "advance" },
      );
    }
    return g;
  }
  const g = play(true);
  expect(g).toEqual(play(false));
  expect(g.stats.police * g.stats.gang).toBeGreaterThan(0);
});
it("matches each inclusive heat band and uses a single previewed draw", () => {
  const table = [
    [2, 3],
    [5, 6],
    [10, 10],
    [18, 15],
    [25, 20],
    [35, 25],
  ];
  for (const difficulty of difficulties)
    for (let heat = 0; heat <= 100; heat++) {
      const { police, gang } = odds(heat, difficulty);
      if (difficulty === "Normal") expect([police, gang]).toEqual(table[Math.floor(heat / 20)]);
      expect(police + gang).toBeLessThanOrEqual(100);
      const g = newGame("heat" + heat, difficulty);
      g.heat = heat;
      const p = preview(g);
      const protectedDay = act({ ...g, prison: 1 }, { type: "advance" });
      expect(protectedDay.encounter).toBeNull();
      let x = protectedDay.rng;
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      const draw = ((x >>> 0) * 100) / 2 ** 32;
      step(g, { type: "advance" });
      expect(g.heat).toBe(p.after);
      expect(g.encounter?.kind).toBe(
        draw < p.police ? "police" : draw < p.police + p.gang ? "gang" : undefined,
      );
    }
});
it("prevents same day XP farming and retains spreads and bank accounting", () => {
  const g = newGame("trades"),
    initial = worth(g);
  for (const qty of [-1, 0, 0.5, 1e5, NaN])
    expect(act(g, { type: "buy", id: 0, qty }).cash).toBe(g.cash);
  for (const type of ["deposit", "withdraw", "borrow", "repay"] as const) step(g, { type, qty: 50 });
  expect(worth(g)).toBe(initial);
  step(g, { type: "buy", id: 0, qty: 2 });
  step(g, { type: "sell", id: 0, qty: 2 });
  expect(worth(g)).toBe(initial - 2 * (g.prices[0] - sellPrice(g, 0)));
  expect(g.xp).toBe(b.tradeXP);
  g.cash = 0;
  g.debt = 50000;
  step(g, { type: "work" });
  expect(g.cash).toBeGreaterThan(0);
  expect(g.ending).toBeNull();
});
it("settles each journey day once for all destinations", () => {
  for (let id = 1; id < cities.length; id++) {
    const g = newGame("world");
    g.rank = 4;
    g.capacity += 20;
    const { cost, days } = travel(g, id),
      before = worth(g),
      net = ledger(g).net;
    step(g, { type: "travel", id });
    expect(g.day).toBe(2);
    expect(worth(g)).toBe(before + net - cost);
    if (days === 2) {
      expect(g.encounter).toBeNull();
      expect(act(g, { type: "rest" })).toEqual(g);
      step(g, { type: "advance" });
    }
    expect(g.city).toBe(id);
    expect(g.day).toBe(days + 1);
    expect(quoteHistory(g, id, 0)).toHaveLength(days + 1);
    expect(decode(g)).toEqual(g);
  }
});
it("handles repeated arrests, payroll, release and both treatments", () => {
  const g = newGame("jail");
  g.cash = 100_000;
  step(g, { type: "hire", id: 0 });
  step(g, { type: "asset", id: 0 });
  for (let i = 1; i <= 7; i++) {
    g.encounter = incident(g, "police");
    const day = g.day;
    step(g, { type: "choice", id: 0 });
    expect(g.day).toBe(day);
    expect(g.prison).toBe(Math.min(5, i));
    step(g, { type: "ack" });
    while (g.prison) {
      const net = ledger(g).net,
        cash = g.cash + g.bank - g.debt;
      expect(act(g, { type: "dismiss", id: 0 })).toEqual(g);
      step(g, { type: "advance" });
      expect(g.encounter).toBeNull();
      expect(g.cash + g.bank - g.debt).toBe(cash + net);
    }
    expect(g.day).toBe(day + Math.min(5, i));
  }
  expect(g.stats.daysInside).toBe(25);
  g.health = 10;
  g.heat = 90;
  g.cash = 5000;
  const rest = act(g, { type: "rest" }),
    hospital = act(g, { type: "hospital" });
  expect(rest.health).toBe(36);
  expect(rest.heat).toBe(66);
  expect(hospital.health).toBe(80);
  expect(hospital.encounter).toBeNull();
  expect(hospital.cash - rest.cash).toBe(-preview(g, "hospital").cost);
});
it("inherits gear, handles permanent crew death and capacity loss", () => {
  const g = newGame("crew");
  step(g, { type: "upgrade" });
  const solo = strength(g);
  step(g, { type: "hire", id: 0 });
  expect(strength(g)).toBeGreaterThan(solo);
  expect(act(g, { type: "hire", id: 5 }).npcs[5].hired).toBe(false);
  g.inventory[0] = g.capacity;
  for (let i = 0; i < 2000; i++) {
    const x = structuredClone(g);
    x.encounter = incident(x, "gang");
    x.rng = 100000 + i * 8101;
    step(x, { type: "choice", id: 1 });
    if (!x.npcs[0].cause) continue;
    expect(used(x)).toBeLessThanOrEqual(x.capacity);
    expect(x.capacity).toBe(b.capacity);
    expect(x.arrests).toBe(0);
    step(x, { type: "choice", id: 0 });
    step(x, { type: "ack" });
    step(x, { type: "hire", id: 0 });
    expect(x.npcs[0].hired).toBe(false);
    expect(x.ending).toBeNull();
    return;
  }
  throw Error("No casualty");
});
it("checks once at zero, persists recovery, and respects cooldown and cap", () => {
  const g = newGame("fall");
  g.day = 251;
  g.health = 1;
  g.rank = 4;
  g.capacity += 20;
  g.equipment = 8;
  for (let i = 0; i < 15; i++) Object.assign(g.npcs[i], { hired: true, loyalty: 100, strength: 60 });
  g.capacity += 60;
  expect(strength(g)).toBe(1000);
  expect(position(strength(g))).toBe(1);
  expect(rescue(g)).toEqual({ chance: 75, hp: 105 });
  g.encounter = incident(g, "gang");
  const outcome = (rng: number) => act({ ...g, rng }, { type: "choice", id: 1 });
  const results = Array.from({ length: 200 }, (_, i) => outcome(100000 + i * 8101));
  const saved = decode(JSON.parse(JSON.stringify(results.find((x) => x.stats.rescues))));
  expect(saved.health).toBe(105);
  expect(rescue(saved).chance).toBe(0);
  expect(act(saved, { type: "choice", id: 1 })).toEqual(saved);
  step(saved, { type: "ack" });
  step(saved, { type: "advance" });
  expect(saved.recovery).toBe(0);
  expect(saved.encounter).toBeNull();
  const dead = results.find((x) => x.ending)!;
  expect(dead.ending).toContain("Died");
  expect(act(dead, { type: "advance" })).toEqual(dead);
});
it("keeps the biography beyond 1,000 days and gates retirement after incidents", () => {
  const g = newGame("long");
  g.cash = 10_000_000; // Keep this longevity fixture solvent.
  for (let i = 0; !g.ending && g.day < 1002 && i < 1001; i++) {
    if (g.encounter) {
      expect(act(g, { type: "retire" })).toEqual(g);
      step(g, { type: "choice", id: 0 });
    }
    if (g.report) step(g, { type: "ack" });
    if (g.day === 250) {
      expect(g.legendary).toBe(true);
      step(g, { type: "continue" });
    }
    if ([49, 50, 51, 199, 200, 201, 249, 250, 251, 365, 1000].includes(g.day)) {
      expect(!!act(g, { type: "retire" }).ending).toBe(g.day >= 250);
      expect(decode(g)).toEqual(g);
    }
    step(g, { type: "advance" });
  }
  for (const [day, title] of Object.entries(chapters))
    expect(g.timeline.filter((x) => x.day === +day && x.title === title)).toHaveLength(1);
  expect(g.milestones).not.toContain("Global Empire");
  expect(g.ending).toBeNull();
  expect(maxHealth(g)).toBe(175);
  g.encounter = incident(g, "police");
  expect(options(g).chance).toBeGreaterThan(0);
});

it("uses full heat on ordinary days and applies the extra rest cooling before exposure", () => {
  const g = newGame("hot");
  g.heat = 100;
  expect(preview(g)).toMatchObject({ police: 35, gang: 25, after: 96 });
  expect(preview(g, "rest")).toMatchObject({ police: 25, gang: 20, after: 76 });
  expect(preview(g, "hospital")).toMatchObject({ police: 0, gang: 0 });
});
it("returns detained staff, promotes them and requires both rank and strength", () => {
  const g = newGame("duty");
  step(g, { type: "hire", id: 0 });
  const n = g.npcs[0];
  n.detained = 1;
  n.health = 58;
  n.xp = 9;
  expect(strength(g)).toBe(0);
  g.prison = 2;
  step(g, { type: "advance" });
  expect(strength(g)).toBeGreaterThan(0);
  expect(n.level).toBe(1);
  step(g, { type: "advance" });
  expect(n.level).toBe(2);
  g.rank = 4;
  g.capacity += 20;
  g.cash = 1e6;
  step(g, { type: "upgrade" });
  expect(g.milestones).not.toContain("Global Empire");
  for (let i = 1; i < 15; i++) step(g, { type: "hire", id: i });
  for (let i = 1; i < 8; i++) step(g, { type: "upgrade" });
  expect(g.milestones).toContain("Global Empire");
  expect(g.timeline.filter((x) => x.title === "Global Empire")).toHaveLength(1);
  expect(g.equipment).toBe(8);
});
it("preserves chapter and encounter order at day 250 and the retirement gate", () => {
  const g = newGame("threshold");
  g.day = 249;
  g.heat = 100;
  let x = act(g, { type: "advance" });
  for (let i = 2; !x.encounter && i < 100; i++) x = act({ ...g, rng: i }, { type: "advance" });
  expect(x.legendary).toBe(true);
  expect(x.encounter).toBeTruthy();
  step(x, { type: "retire" });
  expect(x.ending).toBeNull();
  step(x, { type: "choice", id: 0 });
  step(x, { type: "ack" });
  expect(x.legendary).toBe(true);
  step(x, { type: "retire" });
  expect(x.ending).toBe("Retired in luxury");
});
it("uses the day-specific Second Chance curve and plateaus after 250", () => {
  const g = newGame("curve");
  for (const [day, chance, hp] of b.second) {
    g.day = day;
    expect(rescue(g)).toEqual({ chance, hp });
  }
  const threat = incident(g, "police").danger;
  g.day = 10000;
  expect(incident(g, "police").danger).toBe(threat);
  expect(rescue(g)).toEqual({ chance: 60, hp: 60 });
});
