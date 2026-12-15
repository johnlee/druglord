import { it, expect } from "vitest";
import { round, exit, lineup, type Cue } from "../src/corner/round";
import { clear, contact, distance, streetPlan } from "../src/corner/routes";
import { bounds, crossings, height, isOuterApproach, sheltered } from "../src/corner/world";

it("joins Bay and Lantern along both avenues and keeps only the outside rails", () => {
  expect(bounds.east - bounds.west).toBeCloseTo(79.12);
  expect(bounds.south - bounds.north).toBeCloseTo(79.12);
  expect(crossings).toHaveLength(4);
  for (const { x, z } of crossings) {
    expect(height(x, z)).toBe(0);
    for (const [i, [dx, dz]] of [
      [0, -40],
      [-40, 0],
      [0, 40],
      [40, 0],
    ].entries()) {
      expect(isOuterApproach(x, z, i)).toBe(!crossings.some((b) => b.x === x + dx && b.z === z + dz));
    }
  }
  expect(sheltered(50, -11)).toBe(true);
  expect(sheltered(50, -50)).toBe(false);
  expect(height(40, -23)).toBe(0);
  expect(height(23, -40)).toBe(0);
  expect(height(50, -11)).toBeGreaterThan(0);
});

it("routes around a closed facade, through its opening and out again", () => {
  const blocks = [
    [0, 0, 1, 10],
    [4, 0, 1, 10],
    [2, 5, 5, 0.5],
    [0.65, -5, 1.8, 0.5],
    [3.35, -5, 1.8, 0.5],
  ];
  const next = streetPlan(blocks);
  const p = { x: -1, z: 3 };
  for (const goal of [
    { x: 2, z: 1 },
    { x: 6, z: 3 },
  ]) {
    for (let i = 0; i < 500 && distance(p, goal) > 0.12; i++) {
      const waypoint = next(p, goal);
      const k = Math.min(1, 0.1 / Math.max(0.01, distance(p, waypoint)));
      p.x += k * (waypoint.x - p.x);
      p.z += k * (waypoint.z - p.z);
      expect(clear(blocks, p.x, p.z)).toBe(true);
    }
    expect(distance(p, goal)).toBeLessThan(0.13);
  }
});

it("keeps pedestrians in the walk and spawns the entire mixed roster once", () => {
  const tour = round([], "walk");
  expect(tour.obstacles).toHaveLength(2);
  expect(tour.actors).toHaveLength(0);
  const game = round([], "all");
  expect(game.crewCount()).toBe(15);
  expect(game.remaining()).toBe(16);
  expect(new Set(game.actors.map((a) => a.id)).size).toBe(31);
  expect(game.actors.every((a) => clear(game.obstacles, a.x, a.z))).toBe(true);
  expect(game.actors).toEqual(lineup("all"));
  for (const mode of ["collector", "gang", "police"] as const) {
    const actors = lineup(mode);
    expect(actors.filter((a) => a.faction === mode)).toHaveLength(6);
    expect(actors.filter((a) => a.ally)).toHaveLength(3);
  }
});

it("protects crew, stops hits at walls and auto reloads after the sixth shot", () => {
  const wall = [[0, -2, 3, 1, 3]];
  const g = round(wall, "gang");
  const friend = g.actors[0],
    foe = g.actors[3];
  Object.assign(friend, { x: g.p.x, z: 0.1 });
  const trace = contact(wall, g.p, foe);
  expect(trace).toBeGreaterThan(0);
  expect(trace).toBeLessThan(1);
  expect(contact([[0, -2, 3, 1, 0.8]], g.p, foe)).toBe(1);
  g.tick(0.01, true);
  expect(g.stats.tagged).toBe(0);
  wall.pop();
  for (let i = 0; i < 125; i++) g.tick(0.01, true);
  expect(g.stats.tagged).toBeGreaterThanOrEqual(3);
  expect(friend.hp).toBe(friend.health);
  expect(foe.hp).toBe(0);
  expect(g.p.ammo).toBe(0);
  expect(g.p.reload).toBeGreaterThan(0);
  for (let i = 0; i < 134; i++) g.tick(0.01);
  expect(g.p.ammo).toBe(6);
  expect(g.actors.length).toBe(9);
});

it("recovers only the player after five uninterrupted seconds up to 60 HP", () => {
  const g = round([], "collector");
  for (const a of g.actors) a.next = 500;
  g.p.hp = 51;
  g.stats.hurt = 0;
  g.actors[0].hp = 12;
  for (let i = 0; i < 499; i++) g.tick(0.01);
  expect(g.p.hp).toBe(51);
  for (let i = 0; i < 110; i++) g.tick(0.01);
  expect(g.p.hp).toBeCloseTo(56.5, 0);
  g.stats.hurt = g.stats.time;
  const hp = g.p.hp;
  for (let i = 0; i < 420; i++) g.tick(0.01);
  expect(g.p.hp).toBe(hp);
  for (let i = 0; i < 260; i++) g.tick(0.01);
  expect(g.p.hp).toBe(60);
  expect(g.actors[0].hp).toBe(12);
});

it("resolves zero health, then live extraction, then victory, once per attempt", () => {
  for (const verdict of ["Defeat", "Escape", "Victory"] as const) {
    const log: Cue[] = [];
    const g = round([], "police", (id) => log.push(id));
    for (const a of g.actors) a.hp = 0;
    if (verdict !== "Victory") Object.assign(g.p, exit);
    if (verdict === "Defeat") g.p.hp = 0;
    g.tick(0.01);
    g.tick(0.01, true);
    expect(g.stats.result).toBe(verdict);
    expect(log).toEqual([verdict]);
    expect(g.stats.time).toBe(0.01);
  }
});
