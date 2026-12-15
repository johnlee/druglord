import { expect, it } from "vitest";
import {
  act,
  step,
  newGame,
  incident,
  battleView,
  timingZones,
  commands,
  counterRange,
  turnEffects,
  roundLimit,
  type Encounter,
  type Game,
  type Command,
} from "../src/engine";
import { decode } from "../src/schema";

function encounter(kind: Encounter["kind"], size = 0) {
  const g = newGame("duel-" + kind);
  g.rank = 4;
  g.health = 175;
  g.capacity += size * 4;
  for (const n of g.npcs.slice(0, size)) n.hired = true;
  if (kind === "collector") {
    g.debt = 500;
    g.collection = { due: 1, stage: 4 };
  }
  g.encounter = incident(g, kind);
  return g;
}
function turn(g: Game, move: Command, ally?: string, marks?: number[]) {
  if (!g.encounter?.scene && !g.encounter?.meter) step(g, { type: "enterTiming" });
  step(g, {
    type: "battle",
    round: g.encounter!.meter?.round ?? 1,
    move,
    ally,
    marks: marks ?? (move === "Strike" ? [timingZones(g, "Strike")[0].center] : undefined),
  });
}
for (const kind of ["police", "gang", "collector"] as const) {
  it(kind + " uses only timing marks for successful and failed escapes", () => {
    const g = encounter(kind);
    g.rng = 12345;
    const x = decode(JSON.parse(JSON.stringify(g)));
    expect(battleView(g).crew).toHaveLength(0);
    turn(g, "Run", undefined, [0, 1000]);
    turn(x, "Run", undefined, [0, 1000]);
    expect(g).toEqual(x);
    expect(g.encounter?.meter?.round).toBe(2);
    expect(g.health).toBeLessThan(175);
    expect(g.message).toContain("Caught");
    const hp = g.health;
    const [first, , last] = timingZones(g, "Run");
    const seed = g.rng;
    turn(g, "Run", undefined, [first.center, 0, last.center]);
    expect(g.rng).toBe(seed);
    expect(g.health).toBe(hp);
    expect(g.encounter).toBeNull();
    expect(g.report).toContain("Escaped");
    expect(g.day).toBe(1);
    expect(g.arrests).toBe(0);
    if (kind === "collector") {
      expect(g.debt).toBe(500);
      expect(g.collection).toEqual({ due: 2, stage: 4, failedRuns: 1 });
    }
    expect(decode(g)).toEqual(g);
  });
  it(kind + " can be cleared by depleting resolve without advancing the day", () => {
    const g = encounter(kind, 15);
    g.equipment = 8;
    let before = battleView(g).standing;
    for (let i = 0; i < roundLimit && g.encounter; i++) {
      turn(g, battleView(g).stamina ? "Strike" : "Recover");
      if (g.encounter) {
        expect(battleView(g).standing).toBeLessThanOrEqual(before);
        before = battleView(g).standing;
        expect(decode(g)).toEqual(g);
      }
    }
    // Maximum damage can remove the last two opponents at once.
    expect(before).toBeLessThanOrEqual(2);
    expect(g.encounter).toBeNull();
    expect(g.report).toContain("Cleared");
    expect(g.health).toBeGreaterThan(0);
    expect(g.day).toBe(1);
    expect(g.arrests).toBe(0);
    if (kind === "collector") expect(g.debt).toBe(500);
    else expect(g.stats[kind]).toBe(1);
  });
  it(kind + " resolves on the last round and uses the same permanent ending path", () => {
    const g = encounter(kind);
    for (let i = 0; i < roundLimit; i++) turn(g, "Recover");
    expect(g.encounter).toBeNull();
    expect(g.report).toContain("Out of rounds");
    expect(g.arrests).toBe(kind === "police" ? 1 : 0);
    const dead = encounter(kind);
    dead.cooldown = 1;
    dead.health = 1;
    turn(dead, "Strike");
    expect(dead.ending).toContain("Died");
    expect(dead.health).toBe(0);
    expect(decode(dead)).toEqual(dead);
  });
}
it("counts the actual active team, targets a chosen member and retires injured helpers", () => {
  const g = encounter("collector", 5);
  g.npcs[1].detained = 1;
  g.npcs[2].health = 69;
  g.npcs[4].health = 70;
  const before = battleView(g);
  expect(before.crew.map((n) => n.id)).toEqual(["crew-0", "crew-3", "crew-4"]);
  expect(before.standing).toBe(5);
  expect(act(g, { type: "battle", move: "Crew assist", round: 1, ally: "crew-2" })).toEqual(g);
  turn(g, "Crew assist", "crew-4");
  expect(g.npcs[4].health).toBeLessThan(70);
  expect(g.npcs[0].health).toBe(100);
  expect(g.health).toBe(175);
  expect(battleView(g).crew).toHaveLength(2);
  expect(decode(g)).toEqual(g);
});
it("honors stamina, blocks stale or incompatible inputs and validates saved rounds", () => {
  const g = encounter("collector");
  for (let i = 0; i < 3; i++) turn(g, "Strike");
  expect(battleView(g).stamina).toBe(0);
  const before = structuredClone(g);
  turn(g, "Strike");
  turn(g, "Crew assist");
  step(g, { type: "battle", move: "Recover", round: 1 });
  step(g, { type: "choice", id: 0 });
  step(g, { type: "advance" });
  expect(g).toEqual(before);
  for (const bad of [{ intent: 3 }, { stamina: 5 }, { resolve: 0 }, { opponents: 6 }])
    expect(() =>
      decode({ ...g, encounter: { ...g.encounter, meter: { ...g.encounter?.meter, ...bad } } }),
    ).toThrow();
  turn(g, "Recover");
  expect(battleView(g).stamina).toBe(2);
  turn(g, "Recover");
  expect(battleView(g).stamina).toBe(4);
});

for (const move of ["Strike", "Crew assist"] as const)
  it("telegraphs a stronger reply to repeated " + move + " and resets on recovery", () => {
    const g = encounter("collector", 3);
    turn(g, move);
    const saved = decode(JSON.parse(JSON.stringify(g)));
    const v = battleView(saved);
    expect(v.lastMove).toBe(move);
    const baseline = structuredClone(saved);
    delete baseline.encounter!.meter!.lastMove;
    const marks = move === "Strike" ? [timingZones(saved, move)[0].center] : [];
    const normal = turnEffects(baseline, move, undefined, marks);
    const enhanced = turnEffects(saved, move, undefined, marks);
    expect(enhanced.damage).toBe(Math.ceil(1.5 * normal.damage));
    expect(enhanced.reply).toContain("Heavy counter");
    expect(counterRange(v, move).low).toBeLessThanOrEqual(enhanced.damage);
    expect(counterRange(v, move).high).toBeGreaterThanOrEqual(enhanced.damage);
    expect(saved).toEqual(g);
    turn(g, "Recover");
    expect(counterRange(battleView(g), move).repeated).toBe(false);
    expect(() =>
      decode({
        ...g,
        encounter: { ...g.encounter, meter: { ...g.encounter?.meter, lastMove: "invalid" } },
      }),
    ).toThrow();
  });

it("grades Strike at both edges, including maximum critical damage and misses", () => {
  const g = encounter("collector");
  const v = battleView(g);
  const [{ center, radius, gold }] = timingZones(g, "Strike");
  for (const side of [-1, 1]) {
    const strike = (distance: number) => turnEffects(g, "Strike", undefined, [center + side * distance]);
    expect(strike(0).hit).toBe(v.strike + 8);
    expect(strike(gold)).toMatchObject({ critical: true, hit: v.strike + 8 });
    expect(strike(gold + 1)).toMatchObject({ critical: false, hit: v.strike + 7 });
    expect(strike(radius).hit).toBe(v.strike);
    expect(strike(radius + 1).hit).toBe(0);
  }
  turn(g, "Strike", undefined, [0]);
  expect(battleView(g)).toMatchObject({ stamina: 2, resolve: v.resolve });
  expect(g.health).toBeLessThan(175);
  expect(g.message).toContain("Miss!");
});
it("requires complete timing input only from the player and Run", () => {
  const g = encounter("police", 1);
  step(g, { type: "enterTiming" });
  const action = { type: "battle", round: 1 } as const;
  for (const marks of [[], [NaN], [1.1], [-1], [1001], [500, 500]]) {
    expect(act(g, { ...action, move: "Strike", marks })).toEqual(g);
  }
  const [first, second] = timingZones(g, "Run");
  for (const marks of [[], [0], [first.center, 0], [0, 0, 500], [1, 2, 3, 4]]) {
    expect(act(g, { ...action, move: "Run", marks })).toEqual(g);
  }
  const win = act(g, { ...action, move: "Run", marks: [first.center, second.center] });
  expect(win.outcome?.title).toBe("Got away");
  expect(timingZones(g, "Run")[0].radius).toBeGreaterThan(
    timingZones({ ...g, health: 1 }, "Run")[0].radius,
  );
  expect(commands).toEqual(["Strike", "Recover", "Crew assist", "Run"]);
  turn(g, "Crew assist");
  expect(g.message).toContain("Crew assist");
  const saved = decode(JSON.parse(JSON.stringify(g)));
  expect(saved.encounter?.meter?.lastMove).toBe("Crew assist");
  expect(saved.encounter?.meter?.round).toBe(2);
});

it("the collector shrinks the Run target after each failed attempt through five, even after a recovery or reload", () => {
  let g = encounter("collector", 5);
  g.equipment = 8;
  g.encounter!.danger = 10;
  step(g, { type: "enterTiming" });
  const firstStrike = timingZones(g, "Strike")[0];
  const original = battleView(g).runRadius;
  let previous = original;
  for (let n = 1; n <= 5; n++) {
    const before = structuredClone(g);
    const targets = timingZones(g, "Run");
    expect(targets.every((z) => z.radius === previous)).toBe(true);
    turn(g, "Run", undefined, [0]);
    expect(g).toEqual(before);
    turn(g, "Run", undefined, [0, targets[1].center, 0]);
    g = decode(JSON.parse(JSON.stringify(g)));
    const radius = battleView(g).runRadius;
    expect(radius).toBeLessThan(previous);
    previous = radius;
    if (n === 2) {
      turn(g, "Recover");
      expect(battleView(g).runRadius).toBeLessThan(original);
      previous = battleView(g).runRadius;
    }
  }
  const [a, b] = timingZones(g, "Run");
  expect(a.radius).toBe(10);
  expect(turnEffects(g, "Run", undefined, [a.center - 11, b.center + 11]).escaped).toBe(false);
  expect(timingZones(g, "Strike")[0].radius).toBe(firstStrike.radius);
  turn(g, "Run", undefined, [a.center - 10, b.center + 10]);
  expect(g.outcome?.title).toBe("Got away");
});

for (const kind of ["police", "gang"] as const) {
  it(kind + " ignores the collector penalty and cannot increase it", () => {
    const g = encounter(kind);
    const original = battleView(g).runRadius;
    g.debt = 500;
    g.collection = { due: 2, stage: 0, failedRuns: 3 };
    expect(battleView(g).runRadius).toBe(original);
    turn(g, "Run", undefined, [0, 0]);
    expect(g.collection.failedRuns).toBe(3);
    expect(battleView(g).runRadius).toBeGreaterThanOrEqual(80);
  });
}
it("only a complete failed escape increments the penalty and full repayment clears it", () => {
  let g = encounter("collector");
  g.cash = 50000;
  turn(g, "Run", undefined, [0, 0]);
  expect(g.collection?.failedRuns).toBe(1);
  const [first, second] = timingZones(g, "Run");
  turn(g, "Run", undefined, [first.center, second.center]);
  expect(g.collection?.failedRuns).toBe(1);
  g = decode(JSON.parse(JSON.stringify(g)));
  step(g, { type: "ack" });
  step(g, { type: "hospital" });
  expect(g.encounter?.kind).toBe("collector");
  expect(battleView(g).runRadius).toBeLessThan(80);
  step(g, { type: "choice", id: 2 });
  expect(g.collection?.failedRuns).toBe(1);
  step(g, { type: "ack" });
  step(g, { type: "repay", qty: 1 });
  expect(g.collection?.failedRuns).toBe(1);
  step(g, { type: "repay", qty: g.debt });
  expect(g.collection).toBeUndefined();
  step(g, { type: "borrow", qty: 1000 });
  expect(g.collection?.failedRuns).toBeUndefined();
  for (const failedRuns of [-1, 1.2, 6, null])
    expect(() => decode({ ...g, collection: { ...g.collection, failedRuns } })).toThrow();
});
it("caps failed runs at five and resets on a collector payment", () => {
  const g = encounter("collector");
  g.collection!.failedRuns = 5;
  turn(g, "Run", undefined, [0, 0]);
  expect(g.collection?.failedRuns).toBe(5);
  expect(battleView(g).runRadius).toBe(10);
  const [a, b] = timingZones(g, "Run");
  turn(g, "Run", undefined, [a.center, b.center]);
  step(g, { type: "ack" });
  step(g, { type: "hospital" });
  step(g, { type: "choice", id: 0 });
  expect(g.collection).toBeUndefined();
  expect(g.debt).toBe(0);
});

it("keeps easy travel rivals at the saved rank in either mode", () => {
  for (let rank = 0; rank < 5; rank++) {
    const g = newGame("frequent-46");
    for (const id of [5, 0]) step(g, { type: "travel", id });
    g.rank = rank;
    step(g, { type: "travel", id: 5 });
    expect(g.encounter?.travelRank).toBe(rank);
    const v = battleView(g);
    const street = act(g, { type: "enterScene" });
    expect(street.encounter!.scene!.enemies).toHaveLength(v.opponents);
    expect(v.limit).toBe(20 + 4 * rank);
    expect(counterRange(v).high).toBeLessThanOrEqual(6);
    for (let i = 0; i < 2 && g.encounter; i++) turn(g, "Strike");
    expect(g.outcome?.title).toBe("Victory");
    expect(g.stats.gang).toBe(1);
    expect(decode(g)).toEqual(g);
  }
});

it("carries partial older progress into the meter and accepts only one resolution path", () => {
  const g = encounter("collector");
  const old = decode({
    ...g,
    encounter: {
      ...g.encounter,
      round: 3,
      battle: { opponents: 4, resolve: 40, stamina: 1, intent: 2, last: "Old" },
    },
  });
  expect(battleView(old)).toMatchObject({ resolve: 40, opponents: 4 });
  const scene = old.encounter!.scene!;
  turn(old, "Recover");
  const resumed = decode(JSON.parse(JSON.stringify(old)));
  expect(resumed.encounter?.scene).toBeUndefined();
  expect(resumed.encounter?.meter).toMatchObject({ round: 2, resolve: 40 });
  expect(act(resumed, { type: "enterScene" })).toEqual(resumed);
  expect(
    act(resumed, { type: "finishScene", key: scene.key, hp: scene.health, result: "Victory", crew: {} }),
  ).toEqual(resumed);
  expect(() => decode({ ...resumed, encounter: { ...resumed.encounter, scene } })).toThrow();
  for (const round of [1, 9, null, 2.5])
    expect(() =>
      decode({
        ...resumed,
        encounter: { ...resumed.encounter, meter: { ...resumed.encounter?.meter, round } },
      }),
    ).toThrow();
});
