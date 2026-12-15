import { pulses, type Setup } from "../engine";
import type { Finish } from "../arena/sim";
import { exit, round, type Signal } from "./round";
import { clear, distance } from "./routes";
import { height } from "./world";

// The campaign supplies the whole roster and settles the result. The street
// owns only transient movement, health and animation during this attempt.
export function session(
  setup: Setup,
  blocks: number[][],
  finish: (action: Finish) => void,
  signal: Signal,
  tour = false,
) {
  const game = round(
    blocks,
    tour ? "walk" : setup.kind,
    signal,
    tour ? undefined : { setup, power: pulses[setup.tier].power },
  );
  const { p, actors, stats } = game;
  const keys = new Set<string>();
  const input = { x: 0, z: 0, assist: false };
  let travel = 0,
    done = false,
    seconds = 0,
    eye = 1.65;
  function end(result: Finish["result"]) {
    if (done || tour) return;
    done = true;
    finish({
      type: "finishScene",
      key: setup.key,
      result,
      // Temporary recovery can help finish an encounter but cannot farm HP.
      hp: Math.min(setup.health, Math.ceil(p.hp)),
      crew: Object.fromEntries(actors.filter((a) => a.ally).map((a) => [a.id, a.hp])),
    });
  }
  function look(dx: number, dy: number) {
    p.yaw += dx;
    p.pitch = Math.max(-1.36, Math.min(1.36, p.pitch + dy));
  }
  const held = (name: string) => Number(keys.has(name));
  function tick(dt: number) {
    if (done) return;
    seconds += dt;
    look(
      (held("ArrowRight") - held("ArrowLeft")) * dt * 1.71,
      (held("ArrowUp") - held("ArrowDown")) * dt * 1.39,
    );
    const forward = held("KeyW") - held("KeyS") + input.z;
    const right = held("KeyD") - held("KeyA") + input.x;
    const speed =
      (dt * (held("ShiftLeft") || held("ShiftRight") ? 6 : 3.65)) /
      Math.max(1, Math.hypot(right, forward));
    const sin = Math.sin(p.yaw),
      cos = Math.cos(p.yaw);
    const last = { x: p.x, z: p.z };
    const x = p.x + speed * (sin * forward + cos * right),
      z = p.z + speed * (sin * right - cos * forward);
    if (clear(game.obstacles, x, p.z)) p.x = x;
    if (clear(game.obstacles, p.x, z)) p.z = z;
    travel += distance(last, p);
    if (keys.delete("Space") && !p.jump) p.vy = 4.4;
    p.vy -= 14.5 * dt;
    p.jump = Math.max(0, p.jump + p.vy * dt);
    if (!p.jump && p.vy < 0) p.vy = 0;
    eye += (1.65 + height(p.x, p.z) - eye) * Math.min(1, dt * 22);
    p.assist = input.assist;
    game.tick(dt, keys.has("Fire") || keys.has("KeyJ"));
    if (stats.result) end(stats.result);
  }
  return {
    game,
    tour,
    p,
    actors,
    exit,
    keys,
    input,
    tick,
    look,
    end,
    state: () => ({
      layout: 3,
      kind: setup.kind,
      p: { ...p, y: p.jump },
      actors,
      exit,
      time: seconds,
      travel,
      eye,
      hit: stats.hit,
      hurt: stats.hurt + 0.28,
      done,
      blocks: game.obstacles,
      axes: "+x east, −z north, yaw clockwise from north",
    }),
  };
}
export type Session = ReturnType<typeof session>;
