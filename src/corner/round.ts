import type { Setup } from "../engine/types";
import { height, orionX, lanternZ } from "./world";
import { type Point, clear, contact, distance, streetPlan } from "./routes";

export const modes = {
  all: "All factions",
  gang: "Rivals",
  police: "Police",
  collector: "Collectors",
  walk: "Free Walk",
};
export type Mode = keyof typeof modes;
export type Faction = "crew" | "gang" | "police" | "collector";
export const names = { crew: "Crew", gang: "Rival", police: "Police", collector: "Collector" };
export const exit = { x: orionX + 10, z: lanternZ - 10 };
export const spawn = { x: 0.16, z: 4.64, yaw: 0.57, pitch: 0.095, jump: 0, vy: 0 };
export const pedestrians = [
  [8.56, -11.1, 0.55, 0.52],
  [-6.32, -5.92, 0.55, 0.52],
];
// A fixed demo roster. Each person keeps their name and position on retry.
const crew = [
  "Luca Moretti",
  "Elias Daher",
  "Sara Khalil",
  "Kwame Asare",
  "Taylor Hart",
  "Pietro Rossi",
  "Marc Bernard",
  "Maya Silva",
  "Kojo Boateng",
  "Jordan Brooks",
  "Aditya Sharma",
  "Hugo Durant",
  "Anaïs Bernard",
  "Kofi Owusu",
  "Quinn Reed",
];
const team = [
  [-2, 1.42],
  [2.3, 1.16],
  [-4.25, -0.8],
  [4.64, -1.7],
  [-2.3, 7.2],
  [2.3, 7.3],
  [-6.37, 2.42],
  [7, 2.81],
  [-8.4, -1.7],
  [9.3, 0.8],
  [-1, 10.2],
  [1, 11.4],
  [-14, 1.95],
  [14.24, 2],
  [3.3, 12.7],
];
const opposition = [
  [0.16, -7.35],
  [-2.21, -10.8],
  [2.83, -12.5],
  [-3.56, -18.67],
  [1.1, -22.18],
  [20, -1.86],
  [27, 1.19],
  [32, -2.2],
  [38.5, -7.5],
  [40.3, -21.6],
  [43.5, -34],
  [36, -40.24],
  [24.5, -38.57],
  [9.1, -41.2],
  [-1, -39.7],
  [-3, -31.42],
];
const factions = ["gang", "police", "collector"] as const;
export type Cue =
  | "player"
  | "crew"
  | "foe"
  | "hit"
  | "out"
  | "hurt"
  | "ready"
  | "restore"
  | "Victory"
  | "Escape"
  | "Defeat";
export type Signal = (cue: Cue, point?: Point) => void;
type Encounter = { setup: Setup; power: number };

export function lineup(mode: Mode, setup?: Setup) {
  const all = mode === "all";
  const positions =
    mode === "walk"
      ? []
      : setup
        ? [...team.slice(0, setup.allies.length), ...opposition.slice(0, setup.enemies.length)]
        : all
          ? [...team, ...opposition]
          : [...team.slice(0, 3), ...opposition.slice(0, 6)];
  const count = setup?.allies.length ?? (all ? crew.length : 3);
  return positions.map(([x, z], i) => {
    const ally = i < count,
      k = i - count;
    const faction: Faction = ally ? "crew" : mode === "walk" || mode === "all" ? factions[k % 3] : mode;
    const hire = ally ? setup?.allies[i] : undefined;
    const health = ally ? (hire?.health ?? 82) : (setup?.enemies[k] ?? 72);
    return {
      id: hire?.id ?? (ally ? "crew-" + i : "opponent-" + k),
      name: hire?.name ?? (ally ? crew[i] : names[faction]),
      faction,
      ally,
      x,
      z,
      health,
      hp: health,
      flash: 0,
      struck: 0,
      down: -1,
      facing: ally ? Math.PI : Math.atan2(0.16 - x, 4.64 - z),
      travel: 0,
      speed: 0,
      next: ally ? 1.62 + 0.21 * i : 2.65 + 0.22 * k,
      think: i * 0.009,
      goal: { x, z },
      memory: null as Point | null,
      until: 0,
      target: -2,
      patrol: k % 4,
    };
  });
}
export type Actor = ReturnType<typeof lineup>[number];
type Result = "Victory" | "Defeat" | "Escape";
export type Shot = {
  from: Point;
  to: Point;
  y: number;
  endY: number;
  at: number;
  kind: "player" | "crew" | "foe";
  hit: boolean;
};
const stops = [
  { x: 0, z: 0 },
  { x: 40, z: 0 },
  { x: 40, z: -40 },
  { x: 0, z: -40 },
];
const plus = (p: Point, x: number, z: number) => ({ x: p.x + x, z: p.z + z });
export function round(blocks: number[][], mode: Mode, cue: Signal = () => {}, encounter?: Encounter) {
  const tour = mode === "walk";
  const actors = lineup(mode, encounter?.setup);
  const maxHP = encounter?.setup.max ?? 100;
  const recoveryLimit = Math.floor(maxHP * 0.6);
  const p = {
    ...spawn,
    ...(tour ? {} : { yaw: 0, pitch: -0.029 }),
    hp: encounter?.setup.health ?? 100,
    assist: false,
    ammo: 6,
    reload: 0,
    delay: 0,
    healing: 0,
  };
  const shots: Shot[] = [];
  const stats = {
    time: 0,
    hurt: -10,
    source: 0,
    hit: -1,
    eliminated: -1,
    tagged: 0,
    fired: 0,
    outs: 0,
    result: null as Result | null,
  };
  const route = tour ? null : streetPlan(blocks);
  const obstacles = tour ? [...blocks, ...pedestrians] : blocks;
  const crewCount = () => actors.filter((a) => a.hp && a.ally).length;
  const remaining = () => actors.filter((a) => a.hp && !a.ally).length;
  const eye = (a: Point) => height(a.x, a.z) + (a === p ? 1.65 + p.jump : 1.32);
  function visible(a: Point, b: Point) {
    return contact(blocks, a, b, eye(a), eye(b)) >= 1;
  }
  function finish(result: Result) {
    if (stats.result) return;
    stats.result = result;
    cue(result);
  }
  function emit(a: Point, b: Point, kind: Shot["kind"], hit: boolean, endY = eye(b)) {
    shots.push({
      from: { x: a.x, z: a.z },
      to: { x: b.x, z: b.z },
      y: eye(a),
      endY,
      at: stats.time,
      kind,
      hit,
    });
    cue(kind, a);
  }
  function tag(a: Actor, amount: number) {
    a.hp = Math.max(0, a.hp - amount);
    a.struck = stats.time + 0.16;
    if (!a.hp) a.down = stats.time;
  }
  function fire() {
    stats.fired++;
    p.delay = 0.24;
    if (!--p.ammo) p.reload = 1.29;
    const cx = Math.sin(p.yaw),
      cz = -Math.cos(p.yaw),
      slope = Math.tan(p.pitch);
    const y = eye(p),
      range = slope < 0 ? Math.min(88, -y / slope) : 88;
    const far = plus(p, cx * range, cz * range);
    let best = range * contact(blocks, p, far, y, y + slope * range);
    let target: Actor | undefined;
    for (const a of actors) {
      if (a.ally || !a.hp) continue;
      const x = a.x - p.x,
        z = a.z - p.z,
        d = x * cx + z * cz;
      if (d < 0 || d > best) continue;
      const elevation = y + slope * d - height(a.x, a.z);
      const margin = p.assist ? Math.min(1.15, d * 0.045) : Math.min(0.25, d * 0.009);
      if (elevation < -0.04 || elevation > 1.97 + margin || Math.abs(z * cx - x * cz) > 0.4 + margin)
        continue;
      best = d;
      target = a;
    }
    emit(p, plus(p, cx * best, cz * best), "player", !!target, y + best * slope);
    if (target) {
      tag(target, encounter?.power ?? 26);
      stats.hit = stats.time + 0.14;
      stats.tagged++;
      if (!target.hp) {
        stats.eliminated = stats.time + 0.7;
        stats.outs++;
      }
      cue(target.hp ? "hit" : "out", target);
    }
  }
  function decide(a: Actor, i: number) {
    const d = distance(a, p);
    const sees = d < 29 && visible(a, p);
    let nearest: Point | undefined,
      dist = 24;
    a.target = -2;
    if (!a.ally && sees && d < 23) {
      nearest = p;
      dist = d * (i % 3 === 0 ? 0.53 : 0.82);
      a.target = -1;
    }
    for (let j = 0; j < actors.length; j++) {
      const other = actors[j];
      if (other.ally === a.ally || !other.hp) continue;
      const gap = distance(a, other);
      if (gap >= dist || !visible(a, other)) continue;
      nearest = other;
      dist = gap;
      a.target = j;
    }
    let goal: Point = a;
    if (a.ally) {
      const reach = 4.1 + (i % 5) * 1.54;
      if (!sees || d > reach + 1.5) goal = p;
      else if (nearest && dist > 12 && d < reach) goal = nearest;
    } else {
      if (sees) {
        a.memory = { x: p.x, z: p.z };
        a.until = stats.time + 5;
      }
      if (nearest) {
        if (distance(a, nearest) > 7 + (i % 5)) goal = nearest;
      } else if (a.memory && stats.time < a.until) {
        if (distance(a, a.memory) > 0.7) goal = a.memory;
      } else {
        a.memory = null;
        if (distance(a, stops[a.patrol]) < 2.2) a.patrol = (a.patrol + (i % 2 ? 1 : 3)) % 4;
        goal = stops[a.patrol];
      }
    }
    const q = goal === a ? a : route!(a, goal);
    a.goal = { x: q.x, z: q.z };
    a.think = stats.time + 0.19 + 0.015 * (i % 5);
    if (!nearest || stats.time < a.next || stats.time < 1.6) return;
    a.flash = stats.time + 0.114;
    emit(a, nearest, a.ally ? "crew" : "foe", true);
    if (a.target === -1) {
      p.hp = Math.max(0, p.hp - (encounter?.setup.incoming ?? 6));
      stats.hurt = stats.time;
      stats.source = Math.atan2(a.x - p.x, p.z - a.z);
      p.healing = 0;
      cue("hurt");
    } else tag(actors[a.target], a.ally ? 4 : 9);
    a.next = stats.time + (a.ally ? 2.53 : 3.46) + 0.13 * (i % 6);
  }
  function advanceActor(a: Actor, i: number, dt: number) {
    if (a.think <= stats.time) decide(a, i);
    const gap = distance(a, a.goal);
    const v = gap > 0.12 ? (a.ally ? Math.min(5.22, 2 + distance(a, p) * 0.18) : 1.85) / gap : 0;
    let dx = (a.goal.x - a.x) * v,
      dz = (a.goal.z - a.z) * v;
    for (let j = -1; j < actors.length; j++) {
      const b = j === -1 ? p : actors[j];
      if (!b.hp || b === a) continue;
      const reach = j === -1 ? 1.76 : 1.04;
      if (Math.abs(a.x - b.x) > reach || Math.abs(a.z - b.z) > reach) continue;
      const r = distance(a, b);
      if (r >= reach || r < 0.001) continue;
      const push = ((reach - r) * (j === -1 ? 5 : 3)) / r;
      dx += (a.x - b.x) * push;
      dz += (a.z - b.z) * push;
    }
    const ox = a.x,
      oz = a.z;
    if (dx && clear(blocks, ox + dx * dt, oz, 0.29)) a.x += dx * dt;
    if (dz && clear(blocks, a.x, oz + dz * dt, 0.29)) a.z += dz * dt;
    const step = Math.hypot(a.x - ox, a.z - oz);
    a.travel += step;
    a.speed += (step / dt - a.speed) * Math.min(1, dt * 10);
    const focus = a.target === -1 ? p : actors[a.target];
    if (focus || step > 0.002) {
      const angle = focus ? Math.atan2(focus.x - a.x, focus.z - a.z) : Math.atan2(dx, dz);
      const change = angle - a.facing;
      a.facing += Math.atan2(Math.sin(change), Math.cos(change)) * Math.min(1, dt * 13);
    }
  }
  function tick(dt: number, shoot = false) {
    if (stats.result || tour || dt < 0) return;
    stats.time += dt;
    while (shots.length && shots[0].at < stats.time - 0.24) shots.shift();
    if (!p.hp) return finish("Defeat");
    if (distance(p, exit) < 2.48) return finish("Escape");
    p.delay = Math.max(0, p.delay - dt);
    if (p.reload > 0 && (p.reload = Math.max(0, p.reload - dt)) === 0) {
      p.ammo = 6;
      cue("ready");
    }
    if (shoot && p.delay <= 0 && p.ammo) fire();
    if (!remaining()) return finish("Victory");
    if (!dt) return;
    for (const [i, a] of actors.entries()) {
      if (a.hp) advanceActor(a, i, dt);
      if (!p.hp) return finish("Defeat");
      if (a.ally && a.flash > stats.time && !remaining()) return finish("Victory");
    }
    if (p.hp < recoveryLimit && stats.time - Math.max(0, stats.hurt) >= 5) {
      if (!p.healing) cue("restore");
      p.healing += dt;
      p.hp = Math.min(recoveryLimit, p.hp + dt * 5);
    } else p.healing = 0;
  }
  return { mode, p, maxHP, actors, stats, obstacles, shots, crewCount, remaining, tour, visible, tick };
}
export type Round = ReturnType<typeof round>;
