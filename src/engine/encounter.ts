import { active, clamp, record, maxHealth } from "./core";
import { balance } from "./data";
import { resolve } from "./events";
import type { Game, Action } from "./types";

export const pulses = [
  "Spark",
  "Orbit",
  "Halo",
  "Prism",
  "Flux",
  "Comet",
  "Aurora",
  "Nova",
  "Zenith",
].map((name, tier) => ({ name, power: 10 + tier }));
export function opponentCount(g: Game) {
  const e = g.encounter!;
  if (e.travelRank !== undefined) return balance.incident.rivalHealth[e.travelRank].length;
  return e.kind === "collector"
    ? 1 + (g.collection?.stage ?? 0)
    : clamp(1 + Math.floor(e.danger / 36) + (g.rng % 2), 1, 5);
}
export function setup(g: Game, progress = 1, legacyCount?: number, version = 3) {
  const e = g.encounter!;
  const rivals = e.travelRank === undefined ? undefined : balance.incident.rivalHealth[e.travelRank];
  const count = legacyCount ?? opponentCount(g);
  const seed = (g.rng ^ Math.imul(g.day, 2654435761) ^ g.city) >>> 0;
  return {
    version,
    ...(legacyCount ? { legacyCount } : {}),
    kind: e.kind,
    key: [g.id, g.day, e.kind, seed].join("/") + (version === 3 ? "/3" : ""),
    seed,
    spawn: version === 3 ? 0 : seed % 3,
    exit: version === 3 ? 0 : (seed >>> 6) % 3,
    health: g.health,
    max: maxHealth(g),
    tier: g.equipment,
    ...(rivals ? { incoming: 2 } : {}),
    progress,
    allies: active(g).map(({ id, name, health }) => ({ id, name, health })),
    enemies: Array.from({ length: Math.ceil(count * progress) }, (_, i) =>
      Math.ceil(
        Math.min(1, count * progress - i) *
          (rivals?.[i] ?? [0, 315, 183, 150, 136, 125][count] + Math.min(80, e.danger)),
      ),
    ),
  };
}
export function settleScene(g: Game, a: Extract<Action, { type: "finishScene" }>) {
  const e = g.encounter,
    s = e?.scene;
  if (
    !e ||
    !s ||
    a.key !== s.key ||
    !Number.isInteger(a.hp) ||
    a.hp < 0 ||
    a.hp > (s.version === 3 ? s.health : Math.min(s.max, s.health + 35)) ||
    !["Victory", "Escape", "Defeat", "Conceded"].includes(a.result) ||
    (a.hp === 0) !== (a.result === "Defeat") ||
    !a.crew ||
    s.allies.some((n) => !Number.isInteger(a.crew[n.id]) || a.crew[n.id] < 0 || a.crew[n.id] > n.health)
  )
    return false;
  // Older attempts retain their saved injury rules. In the new layout an
  // ally can leave the match without changing their health in the career.
  for (const n of s.version === 3 ? [] : active(g)) {
    const hp = Math.max(1, a.crew[n.id]);
    if (hp === n.health) continue;
    const note = n.name + " −" + (n.health - hp) + " HP" + (hp < 70 ? " · Injured" : "");
    n.health = hp;
    record(g, n.history, e.title + " · " + note);
    e.affected.push(note);
  }
  if (a.hp < g.health) g.stats.injuries++;
  g.health = a.hp;
  return resolve(g, 1, {
    mode: "street",
    success: a.result === "Victory" || a.result === "Escape",
    escaped: a.result === "Escape",
    result: a.result + " · " + a.hp + " HP",
  });
}
