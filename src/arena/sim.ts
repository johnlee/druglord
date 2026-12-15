import { pulses, type Setup, type Action } from "../engine";
export type Finish = Extract<Action, { type: "finishScene" }>;
export type Point = { x: number; z: number };
export const blocks = [
  [-12, -11, 12, 12],
  [12, -13, 12, 10],
  [-13, 10, 12, 11],
  [13, 10, 12, 11],
];
export function clear(x: number, z: number, r = 0.43) {
  return (
    Math.max(Math.abs(x), Math.abs(z)) < 22 - r &&
    blocks.every(([a, b, w, d]) => Math.abs(x - a) > w / 2 + r || Math.abs(z - b) > d / 2 + r)
  );
}
const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
function visible(a: Point, b: Point, r = 0.08) {
  const n = Math.ceil(dist(a, b) * 3);
  for (let i = 1; i < n; i++)
    if (!clear(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, r)) return false;
  return true;
}
// Route around storefronts via the connected sidewalk corners.
const corners = blocks.flatMap(([x, z, w, d]) =>
  [-1, 1].flatMap((i) => [-1, 1].map((j) => ({ x: x + i * (w / 2 + 0.8), z: z + j * (d / 2 + 0.8) }))),
);
const paths = corners.map((a) => corners.map((b) => (visible(a, b, 0.43) ? dist(a, b) : Infinity)));
for (let k = 0; k < corners.length; k++)
  for (const row of paths)
    for (let j = 0; j < row.length; j++) row[j] = Math.min(row[j], row[k] + paths[k][j]);
function waypoint(a: Point, p: Point) {
  if (visible(a, p, 0.43)) return p;
  const goals = corners.map((b) => (visible(b, p, 0.43) ? dist(b, p) : Infinity));
  let best = Infinity,
    goal = p;
  corners.forEach((b, i) => {
    if (dist(a, b) < 0.15 || !visible(a, b, 0.43)) return;
    const cost = dist(a, b) + Math.min(...goals.map((v, j) => v + paths[i][j]));
    if (cost < best) {
      best = cost;
      goal = b;
    }
  });
  return goal;
}
function move(a: Point, x: number, z: number) {
  if (clear(a.x + x, a.z)) a.x += x;
  if (clear(a.x, a.z + z)) a.z += z;
}
export function simulation(
  s: Setup,
  finish: (a: Finish) => void,
  sound: (id: "pulse" | "heal" | "counter") => void,
) {
  const p = {
    x: 0,
    z: 13 + s.spawn * 2,
    y: 0,
    vy: 0,
    yaw: 0,
    pitch: 0,
    hp: s.health,
    charge: true,
    healing: 0,
    ammo: 6,
    reload: 0,
    delay: 0,
  };
  const exit = { x: [-14, 14, 0][s.exit], z: -20 };
  const actors = [
    ...s.allies.map((n, i) => ({
      ...n,
      x: (i % 2 ? 1 : -1) * (2.1 + (i % 3) * 1.2),
      z: p.z - 3.9 + Math.floor(i / 3) * 1.6,
      ally: true,
    })),
    ...s.enemies.map((health, i) => ({
      id: "enemy" + i,
      name: "",
      health,
      x: [0, -3, 3, -4, 4][i],
      z: 1 - (s.seed % 4) - i * 2,
      ally: false,
    })),
  ].map((a, i) => ({
    ...a,
    hp: a.health,
    next: 2 + i * 0.21,
    flash: 0,
    moving: false,
    facing: Math.PI,
  }));
  const keys = new Set<string>();
  const input = { x: 0, z: 0, assist: false };
  let time = 0,
    done = false,
    hit = 0,
    hurt = 0;
  function end(result: Finish["result"]) {
    if (done) return;
    done = true;
    finish({
      type: "finishScene",
      key: s.key,
      result,
      hp: p.hp,
      crew: Object.fromEntries(actors.filter((a) => a.ally).map((a) => [a.id, a.hp])),
    });
  }
  function look(dx: number, dy: number) {
    p.yaw += dx;
    p.pitch = Math.max(-1.1, Math.min(1.1, p.pitch + dy));
  }
  function tick(dt: number) {
    if (done) return;
    time += dt;
    const held = (key: string) => Number(keys.has(key));
    look(
      (held("ArrowRight") - held("ArrowLeft")) * dt * 1.65,
      (held("ArrowUp") - held("ArrowDown")) * dt,
    );
    const x = held("KeyD") - held("KeyA") + input.x,
      z = held("KeyW") - held("KeyS") + input.z;
    const speed = (dt * 3.7) / Math.max(1, Math.hypot(x, z));
    move(
      p,
      (Math.cos(p.yaw) * x + Math.sin(p.yaw) * z) * speed,
      (Math.sin(p.yaw) * x - Math.cos(p.yaw) * z) * speed,
    );
    if (dist(p, exit) < 2.6) return end("Escape");
    if (!p.y && keys.delete("Space")) p.vy = 5;
    p.vy -= dt * 13;
    p.y = Math.max(0, p.y + p.vy * dt);
    if (!p.y && p.vy < 0) p.vy = 0;
    if (p.charge && keys.has("KeyH") && p.hp < s.max) {
      p.charge = false;
      p.healing = 1.2;
    }
    if (p.healing > 0 && (p.healing -= dt) <= 0) {
      p.hp = Math.min(s.max, p.hp + 35);
      sound("heal");
    }
    if (p.reload > 0 && (p.reload -= dt) <= 0) p.ammo = 6;
    p.delay = Math.max(0, p.delay - dt);
    const foes = actors.filter((a) => !a.ally && a.hp > 0);
    if (keys.has("Fire") && p.delay <= 0 && p.ammo) {
      p.delay = 0.5;
      if (!--p.ammo) p.reload = 1.8;
      sound("pulse");
      const target = foes
        .sort((a, b) => dist(p, a) - dist(p, b))
        .find((a) => {
          const dx = a.x - p.x,
            dz = a.z - p.z;
          const forward = dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw);
          const pad = input.assist ? forward * 0.045 : 0;
          return (
            forward > 0 &&
            Math.abs(dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw)) < 0.51 + pad &&
            Math.abs(0.55 + p.y + Math.tan(p.pitch) * forward) < 1 + pad &&
            visible(p, a)
          );
        });
      if (target) {
        target.hp = Math.max(0, target.hp - pulses[s.tier].power);
        hit = time + 0.16;
      }
    }
    if (!foes.some((f) => f.hp)) return end("Victory");
    for (const [i, a] of actors.entries()) {
      if (!a.hp) continue;
      const d = dist(p, a);
      if (!a.ally) a.facing = Math.atan2(p.x - a.x, p.z - a.z);
      a.moving = d > (a.ally ? 4.5 : 7) || !visible(a, p);
      if (a.moving) {
        const goal = waypoint(a, p);
        const step = Math.min(1, (dt * (a.ally ? 4.6 : 1.1)) / Math.max(0.01, dist(a, goal)));
        move(a, (goal.x - a.x) * step, (goal.z - a.z) * step);
      }
      for (const other of [p, ...actors]) {
        if (other === a || !other.hp) continue;
        const gap = dist(a, other);
        if (gap > 0 && gap < 1.35)
          move(a, ((a.x - other.x) * dt * 3) / gap, ((a.z - other.z) * dt * 3) / gap);
      }
      if (!a.ally && d < 7 && d > 3) move(a, Math.sin(time * 1.4 + i) * dt * 0.95, 0);
      if (time < a.next) continue;
      if (a.ally) {
        const foe = foes.find((f) => f.hp && visible(a, f));
        if (!foe) continue;
        a.facing = Math.atan2(foe.x - a.x, foe.z - a.z);
        foe.hp = Math.max(0, foe.hp - 3);
        a.next = time + 2;
        if (!foes.some((f) => f.hp)) return end("Victory");
      } else {
        const friends = actors.filter((f) => f.ally && f.hp && visible(a, f));
        const victim =
          friends.length && (i + Math.floor(time / 3)) % 3 === 0 ? friends[i % friends.length] : p;
        if (!visible(a, victim)) continue;
        victim.hp = Math.max(0, victim.hp - (victim === p ? 7 : 16));
        if (victim === p) {
          hurt = time + 0.28;
          sound("counter");
        }
        if (!p.hp) return end("Defeat");
        a.next = time + 3.3 + foes.length * 1.05;
      }
      a.flash = time + 0.16;
    }
  }
  return {
    kind: s.kind,
    p,
    actors,
    exit,
    input,
    keys,
    tick,
    end,
    look,
    state: () => ({
      p,
      actors,
      exit,
      time,
      hit,
      hurt,
      done,
      blocks,
      axes: "+x east, −z north, yaw clockwise from north",
    }),
  };
}
export type Sim = ReturnType<typeof simulation>;
