import { it, expect } from "vitest";
import { act, capacity, incident, newGame, pulses, setup, step, type Encounter } from "../src/engine";
import { simulation, clear, type Finish } from "../src/arena/sim";
import { decode } from "../src/schema";
function street(kind: Encounter["kind"] = "collector", stage = 0) {
  const g = newGame("night");
  if (kind === "collector") {
    g.debt = 200;
    g.collection = { due: 1, stage };
  }
  g.encounter = incident(g, kind);
  return g;
}
it.each(pulses.map((p, i) => [i, p.power]))(
  "tier %i saves one pulse and reloads automatically",
  (tier, power) => {
    const g = street();
    g.equipment = tier;
    const start = act(g, { type: "enterScene" });
    const s = decode({ game: JSON.parse(JSON.stringify(start)) }).encounter!.scene!;
    expect(s.tier).toBe(tier);
    expect(s.allies).toEqual([]);
    expect(start.rng).toBe(g.rng);
    expect(act(start, { type: "advance" })).toEqual(start);
    expect(act(start, { type: "choice", id: 0 })).toEqual(start);
    const sim = simulation(
      s,
      () => {},
      () => {},
    );
    sim.keys.add("Fire");
    sim.tick(0.01);
    expect(sim.actors[0].hp).toBe(s.enemies[0] - power);
    for (let i = 0; i < 165; i++) sim.tick(1 / 60);
    expect(sim.p.ammo).toBe(0);
    sim.keys.clear();
    for (let i = 0; i < 120; i++) sim.tick(1 / 60);
    expect(sim.p.ammo).toBe(6);
  },
);
it("connects all authored starts to every exit and gives crossing priority", () => {
  for (let spawn = 0; spawn < 3; spawn++)
    for (let exit = 0; exit < 3; exit++) {
      const results: Finish[] = [];
      const sim = simulation(
        { ...setup(street()), spawn, exit },
        (a) => results.push(a),
        () => {},
      );
      sim.keys.add("KeyW");
      for (let i = 0; i < 1250 && sim.p.z > sim.exit.z && !results.length; i++) sim.tick(1 / 60);
      sim.keys.clear();
      sim.keys.add(exit === 0 ? "KeyA" : "KeyD");
      for (let i = 0; i < 690; i++) sim.tick(1 / 60);
      expect(results.map((r) => r.result)).toEqual(["Escape"]);
      expect(clear(sim.p.x, sim.p.z)).toBe(true);
      sim.end("Conceded");
      expect(results).toHaveLength(1);
    }
  const s = setup(street());
  const results: Finish[] = [];
  const sim = simulation(
    s,
    (a) => results.push(a),
    () => {},
  );
  Object.assign(sim.p, sim.exit);
  sim.actors[0].hp = 0;
  sim.tick(0.01);
  expect(results[0].result).toBe("Escape");
});
it("preserves v2 injuries by ID, skips unavailable crew and rejects duplicate and stale settlement", () => {
  const g = street("gang");
  g.npcs.slice(0, 4).forEach((n) => {
    n.hired = true;
  });
  g.npcs[2].health = 50;
  g.npcs[3].detained = 1;
  g.npcs[4].cause = "Prior loss";
  capacity(g);
  step(g, { type: "enterScene" });
  g.encounter!.scene = setup(g, 1, undefined, 2);
  const s = decode(g).encounter!.scene!;
  expect(s.allies.map((n) => n.id)).toEqual(g.npcs.slice(0, 2).map((n) => n.id));
  const a: Finish = {
    type: "finishScene",
    key: s.key,
    result: "Victory",
    hp: 76,
    crew: { [s.allies[1].id]: 0, [s.allies[0].id]: 94 },
  };
  expect(act(g, { ...a, key: "expired" })).toEqual(g);
  expect(act(g, { ...a, crew: {} })).toEqual(g);
  const after = decode(act(g, a));
  expect(after.npcs.slice(0, 4).map((n) => n.health)).toEqual([94, 1, 50, 100]);
  expect(after.npcs[1].cause).toBe("");
  expect(after.npcs[4].cause).toBe("Prior loss");
  expect(after.report).toContain(g.npcs[1].name);
  expect(after.stats.gang).toBe(1);
  expect(act(after, a)).toEqual(after);
});
it("migrates old resolve, injuries and debt without loading any round engine", () => {
  const g = street("collector", 3);
  g.health = 62;
  const old = {
    ...g,
    collection: { ...g.collection, failedRuns: 5 },
    encounter: {
      ...g.encounter,
      round: 3,
      battle: { opponents: 4, resolve: 40, stamina: 1, intent: 1, lastMove: "Guard", last: "Old" },
    },
  };
  const current = decode({ game: old });
  expect(current.encounter!.scene!.enemies.length).toBe(2);
  expect(current.health).toBe(62);
  expect(current.collection).toEqual({ due: 1, stage: 3 });
  expect(current.encounter).not.toHaveProperty("battle");
  expect(current.rng).toBe(g.rng);
  expect(decode(current)).toEqual(current);
  current.encounter!.scene!.tier = 8;
  expect(() => decode(current)).toThrow();
});
it("resolves incapacity through Second Chance or a permanent ending", () => {
  const g = street("police");
  g.health = 1;
  step(g, { type: "enterScene" });
  const a: Finish = {
    type: "finishScene",
    key: g.encounter!.scene!.key,
    hp: 0,
    crew: {},
    result: "Defeat",
  };
  expect(act({ ...g, cooldown: 2 }, a).ending).toContain("Died");
  const saved = act({ ...g, rng: 1 }, a);
  expect(saved.recovery).toBe(1);
  expect(saved.outcome?.title).toBe("Second chance");
});
it("plays a solo encounter to victory with one heal and a single callback", () => {
  const results: Finish[] = [];
  const sim = simulation(
    setup(street()),
    (a) => results.push(a),
    () => {},
  );
  sim.keys.add("Fire");
  for (let i = 0; i < 3600; i++) {
    const foe = sim.actors[0];
    sim.p.yaw = Math.atan2(foe.x - sim.p.x, sim.p.z - foe.z);
    if (i === 160) sim.keys.add("KeyH");
    sim.tick(1 / 60);
  }
  expect(results.map((r) => r.result)).toEqual(["Victory"]);
  expect(sim.p.charge).toBe(false);
});
it("uses the saved legacy lineup even if subsequent draws changed parity", () => {
  const g = street("gang");
  const old = {
    ...g,
    encounter: {
      ...g.encounter,
      round: 2,
      battle: { opponents: 5, resolve: 80, stamina: 2, intent: 0, last: "Committed" },
    },
  };
  const next = decode(old);
  expect(next.encounter!.scene!.enemies).toHaveLength(5);
  expect(decode(next)).toEqual(next);
});
it("keeps all 15 allies available, with a clear route around corners", () => {
  const g = street("police");
  g.npcs.slice(0, 15).forEach((n) => {
    n.hired = true;
    n.health = 100;
  });
  const s = setup(g);
  expect(s.allies).toHaveLength(15);
  const sim = simulation(
    s,
    () => {},
    () => {},
  );
  sim.p.x = 20;
  sim.p.z = 0;
  for (let i = 0; i < 60 * 7; i++) sim.tick(1 / 60);
  expect(sim.actors.every((a) => clear(a.x, a.z))).toBe(true);
  expect(sim.actors.filter((a) => a.ally && a.x > 10).length).toBeGreaterThan(4);
  expect(sim.actors.some((a) => !a.ally && a.hp < a.health)).toBe(true);
});

it("keeps prior scene destinations readable and rejects unknown district layouts", () => {
  const g = street();
  const e = g.encounter!;
  e.scene = setup(g, 1, undefined, 1);
  const s = decode({ game: g }).encounter!.scene!;
  expect(
    simulation(
      s,
      () => {},
      () => {},
    ).exit.z,
  ).toBe(-20);
  e.scene.version = 99;
  expect(() => decode(g)).toThrow();
});
it("leaves the whole district open in standalone free walk without settling", () => {
  const s = setup(street());
  const results: Finish[] = [];
  const sim = simulation(
    { ...s, exit: 2 },
    (a) => results.push(a),
    () => {},
    true,
  );
  sim.keys.add("KeyW");
  for (let i = 0; i < 1450; i++) sim.tick(1 / 60);
  expect(sim.p.z).toBeLessThan(-53);
  expect(clear(sim.p.x, sim.p.z)).toBe(true);
  expect(sim.actors).toHaveLength(0);
  expect(results).toEqual([]);
});
