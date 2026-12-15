import { it, expect } from "vitest";
import { newGame, act, incident, capacity, type Encounter, type Action, pulses } from "../src/engine";
import { decode } from "../src/schema";
import { session } from "../src/corner/session";
import type { Finish } from "../src/arena/sim";

const silent = () => {};
function career(kind: Encounter["kind"], size = 0, tier = 0) {
  const g = newGame("joined");
  g.cash = 80000;
  g.equipment = tier;
  if (kind === "collector") {
    g.debt = 1000;
    g.collection = { due: 1, stage: 1 };
  }
  for (const n of g.npcs.slice(0, size)) {
    n.hired = true;
    n.health = 86;
  }
  capacity(g);
  g.encounter = incident(g, kind);
  return act(g, { type: "enterScene" });
}
it.each(["collector", "gang", "police"] as const)(
  "starts the %s campaign roster from its saved scene",
  (kind) => {
    const g = decode(career(kind, 1));
    const setup = g.encounter!.scene!;
    const run = session(setup, [], silent, silent);
    expect(setup.version).toBe(3);
    expect(
      run.actors.filter((a) => a.ally).map(({ id, name, hp }) => ({ id, name, health: hp })),
    ).toEqual(setup.allies);
    expect(run.actors.filter((a) => a.faction === kind).map((a) => a.hp)).toEqual(setup.enemies);
    expect(run.actors).toHaveLength(1 + setup.enemies.length);
    expect(run.p.hp).toBe(g.health);
    expect(run.exit).toEqual({ x: 50, z: -50 });
    expect(session(setup, [], silent, silent).state()).toEqual(run.state());
  },
);
it("carries every upgrade into the approved street, including solo starts", () => {
  for (const [i, tier] of pulses.entries()) {
    const g = career("gang", 0, i);
    const run = session(g.encounter!.scene!, [], silent, silent);
    expect(run.actors.every((a) => !a.ally)).toBe(true);
    run.keys.add("Fire");
    run.tick(0);
    expect(run.actors[0].hp).toBe(run.actors[0].health - tier.power);
    expect(run.p.ammo).toBe(5);
  }
});
it("carries all 15 hires, with no visitor or additional units", () => {
  const scene = career("police", 15).encounter!.scene!;
  expect(scene.allies.length).toBe(15);
  const run = session(scene, [], silent, silent);
  expect(run.actors.map((a) => a.id).slice(0, 15)).toEqual(scene.allies.map((n) => n.id));
  expect(run.actors.length).toBe(15 + scene.enemies.length);
});
it.each(["Escape", "Victory", "Conceded", "Defeat"] as const)(
  "settles %s exactly once without changing crew health",
  (result) => {
    const g = career("gang", 1);
    const scene = g.encounter!.scene!;
    const results: Finish[] = [];
    const sim = session(scene, [], (a) => results.push(a), silent);
    sim.actors[0].hp = 0;
    if (result === "Escape") Object.assign(sim.p, sim.exit);
    if (result === "Victory") for (const a of sim.actors) a.hp = 0;
    if (result === "Defeat") sim.p.hp = 0;
    if (result === "Conceded") sim.end(result);
    sim.tick(0.01);
    sim.end("Conceded");
    expect(results).toHaveLength(1);
    const a = results[0];
    expect(a.result).toBe(result);
    expect(act(g, { ...a, key: "stale" })).toEqual(g);
    const next = act(g, a);
    expect(next.encounter).toBeNull();
    expect(next.npcs.map((n) => [n.id, n.health, n.hired, n.detained, n.cause])).toEqual(
      g.npcs.map((n) => [n.id, n.health, n.hired, n.detained, n.cause]),
    );
    expect(next.stats.gang).toBe(1);
    expect(next.day).toBe(g.day);
    expect(act(next, a)).toEqual(next);
  },
);
it("keeps temporary recovery inside the match and rejects surplus HP at settlement", () => {
  const g = career("collector");
  g.health = 29;
  const first = g.encounter!.scene!;
  first.health = 29;
  const results: Finish[] = [];
  const sim = session(first, [], (a) => results.push(a), silent);
  for (const a of sim.actors) a.next = 100;
  for (let i = 0; i < 1400; i++) sim.tick(0.01);
  expect(sim.p.hp).toBe(60);
  Object.assign(sim.p, sim.exit);
  sim.tick(0.01);
  const result = results[0];
  expect(result.hp).toBe(29);
  expect(act(g, { ...result, hp: 60 } as Action)).toEqual(g);
  const next = act(g, result);
  expect(next.health).toBe(29);
  expect(next.debt).toBe(g.debt);
  expect(next.collection?.stage).toBe(2);
});
