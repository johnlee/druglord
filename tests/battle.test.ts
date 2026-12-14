import { expect, it } from "vitest";
import {
  act,
  step,
  newGame,
  incident,
  battleView,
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
  g.capacity += 20 + size * 4;
  for (const n of g.npcs.slice(0, size)) n.hired = true;
  if (kind === "collector") {
    g.debt = 500;
    g.collection = { due: 1, stage: 4 };
  }
  g.encounter = incident(g, kind);
  return g;
}
function turn(g: Game, move: Command, ally?: string) {
  step(g, { type: "battle", round: g.encounter!.round, move, ally });
}
for (const kind of ["police", "gang", "collector"] as const) {
  it(kind + " uses the saved stream for successful and failed escapes", () => {
    const g = encounter(kind);
    g.rng = 12345;
    const x = decode(JSON.parse(JSON.stringify(g)));
    expect(battleView(g).crew).toHaveLength(0);
    expect(battleView(g).odds).toBeLessThan(78);
    turn(g, "Run");
    turn(x, "Run");
    expect(g).toEqual(x);
    expect(g.encounter?.round).toBe(2);
    expect(g.health).toBeLessThan(175);
    expect(g.message).toContain("Caught");
    const hp = g.health;
    g.rng = 1;
    turn(g, "Run");
    expect(g.health).toBe(hp);
    expect(g.encounter).toBeNull();
    expect(g.report).toContain("Escaped");
    expect(g.day).toBe(1);
    expect(g.arrests).toBe(0);
    if (kind === "collector") {
      expect(g.debt).toBe(500);
      expect(g.collection).toEqual({ due: 2, stage: 4 });
    }
    expect(decode(g)).toEqual(g);
  });
  it(kind + " can be cleared by depleting resolve without advancing the day", () => {
    const g = encounter(kind, 15);
    g.equipment = 8;
    let before = battleView(g).standing;
    for (let i = 0; i < roundLimit && g.encounter; i++) {
      turn(g, battleView(g).stamina ? "Strike" : "Guard");
      if (g.encounter) {
        expect(battleView(g).standing).toBeLessThanOrEqual(before);
        before = battleView(g).standing;
        expect(decode(g)).toEqual(g);
      }
    }
    expect(before).toBe(1);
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
    for (let i = 0; i < roundLimit; i++) turn(g, "Guard");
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
  step(g, { type: "battle", move: "Guard", round: 1 });
  step(g, { type: "choice", id: 0 });
  step(g, { type: "advance" });
  expect(g).toEqual(before);
  for (const bad of [{ intent: 3 }, { stamina: 5 }, { resolve: 0 }, { opponents: 6 }])
    expect(() =>
      decode({ ...g, encounter: { ...g.encounter, battle: { ...g.encounter?.battle, ...bad } } }),
    ).toThrow();
  turn(g, "Recover");
  expect(battleView(g).stamina).toBe(2);
  turn(g, "Guard");
  expect(battleView(g).stamina).toBe(3);
});

for (const move of ["Strike", "Crew assist"] as const)
  it("telegraphs a stronger reply to repeated " + move + " and resets on guard", () => {
    const g = encounter("collector", 3);
    turn(g, move);
    const saved = decode(JSON.parse(JSON.stringify(g)));
    const v = battleView(saved);
    expect(v.lastMove).toBe(move);
    const baseline = structuredClone(saved);
    delete baseline.encounter!.battle!.lastMove;
    const normal = turnEffects(baseline, move);
    const enhanced = turnEffects(saved, move);
    expect(enhanced.damage).toBe(Math.ceil(1.5 * normal.damage));
    expect(enhanced.reply).toContain("Heavy counter");
    expect(counterRange(v, move).low).toBeLessThanOrEqual(enhanced.damage);
    expect(counterRange(v, move).high).toBeGreaterThanOrEqual(enhanced.damage);
    expect(saved).toEqual(g);
    turn(g, "Guard");
    expect(counterRange(battleView(g), move).repeated).toBe(false);
    expect(() =>
      decode({
        ...g,
        encounter: { ...g.encounter, battle: { ...g.encounter?.battle, lastMove: "invalid" } },
      }),
    ).toThrow();
  });
