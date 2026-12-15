import { active, clamp, maxHealth, record, roll } from "./core";
import { ratings, resolve } from "./events";
import { opponentCount } from "./encounter";
import type { Game, Action, BattleState, Command } from "./types";

export const roundLimit = 8;
export const commands: Command[] = ["Strike", "Recover", "Crew assist", "Run"];
// Half-widths in thousandths of the bar. The bands do not overlap, so
// changing opponent intent or recovering stamina cannot undo a penalty.
const runWindows = [
  [80, 200],
  [55, 79],
  [35, 54],
  [21, 34],
  [12, 20],
  [10, 10],
] as const;

export const maxRunFailures = runWindows.length - 1;
function escapeRadius(failures: number, agility: number) {
  const [min, max] = runWindows[failures];
  return min + ((max - min) * (agility - 10)) / 80;
}

export const intents = ["Winding up", "Pressing forward", "Catching breath"];
export const resolveLimit = (danger: number, opponents: number, travelRank?: number) =>
  travelRank === undefined
    ? 36 + opponents * 10 + Math.min(32, Math.floor(danger / 3))
    : 20 + 4 * travelRank;

// An opening preview never draws from the career stream. After the first command,
// the original group size persists even as the opposing side loses resolve.
function opening(g: Game): BattleState {
  const e = g.encounter!;
  // A street save has no live position. Carry its roster and any partial
  // resolve from an older save into the first timed round.
  const opponents = e.scene?.legacyCount ?? e.scene?.enemies.length ?? opponentCount(g);
  const limit = resolveLimit(e.danger, opponents, e.travelRank);
  return {
    round: 1,
    opponents,
    resolve: Math.max(1, Math.round(limit * (e.scene?.progress ?? 1))),
    stamina: 3,
    intent: (g.rng >>> 8) % 3,
    last: "",
  };
}
export function battleView(g: Game, ally?: string) {
  const e = g.encounter!;
  const state = e.meter ?? opening(g);
  const limit = resolveLimit(e.danger, state.opponents, e.travelRank);
  const standing = Math.ceil((state.opponents * state.resolve) / limit);
  const crew = active(g);
  const helper = crew.find((n) => n.id === ally) ?? crew[0];
  const { power, resilience } = ratings(g, e.kind, crew);
  const strike = 14 + g.rank + Math.floor((18 * power) / (250 + power));
  const assist = helper
    ? Math.round(11 + ((helper.strength + helper.level) * helper.loyalty * helper.health) / 16000)
    : 0;
  const agility = clamp(
    26 +
      10 * state.stamina +
      Math.floor((12 * g.health) / maxHealth(g)) +
      Math.min(15, 5 * crew.length) +
      [0, -12, 10][state.intent] -
      4 * (standing - 1) -
      Math.floor(e.danger / 8),
    10,
    90,
  );
  const failedRuns = e.kind === "collector" ? (g.collection?.failedRuns ?? 0) : 0;
  const incoming =
    e.travelRank !== undefined
      ? 2 + Math.floor(e.travelRank / 2)
      : Math.round(
          (5 +
            e.danger * 0.18 +
            2 * (standing - 1) +
            [10, 5, 0][state.intent] +
            Math.max(0, state.round - 4) * 3) *
            (1 - (0.56 * resilience) / (260 + resilience)),
        );
  return {
    ...state,
    limit,
    standing,
    crew,
    helper,
    strike,
    assist,
    failedRuns,
    runRadius: escapeRadius(failedRuns, agility),
    incoming,
    variation: e.travelRank === undefined ? 6 : 2,
  };
}
export function counterRange(v: ReturnType<typeof battleView>, move?: Command) {
  const repeated = move === v.lastMove && (move === "Strike" || move === "Crew assist");
  const scale = repeated ? 1.5 : 1;
  return {
    repeated,
    scale,
    low: Math.ceil(v.incoming * scale),
    high: Math.ceil((v.incoming + v.variation) * scale),
  };
}

// Marker positions use thousandths of a sweep. Target placement never consumes a game draw.
export type TimedMove = "Strike" | "Run";
export function timingZones(g: Game, move: TimedMove) {
  const shift = (g.rng + 53 * (g.encounter!.meter?.round ?? 1)) % 151;
  if (move === "Strike") return [{ center: 460 + shift, radius: 200, gold: 45 }];
  const { runRadius } = battleView(g);
  return [510 + shift, 455 - Math.floor(shift / 2), 725 - Math.floor(shift / 2)].map((center) => ({
    center,
    radius: runRadius,
    gold: 0,
  }));
}

export function scoreTiming(zones: ReturnType<typeof timingZones>, marks: number[]) {
  const hits = marks.map((mark, i) => Math.abs(mark - zones[i].center) <= zones[i].radius);
  const count = hits.filter(Boolean).length;
  const done = zones.length === 1 ? marks.length === 1 : count === 2 || marks.length - count === 2;
  const zone = zones[0];
  const distance = Math.abs((marks[0] ?? 1000) - zone.center);
  const critical = zone.gold > 0 && distance <= zone.gold;
  const bonus = critical
    ? 8
    : Math.max(0, Math.floor((8 * (zone.radius - distance)) / (zone.radius - zone.gold)));
  return { hits, count, done, critical, bonus };
}

// The visual playback and engine settle from the same marks and saved counter stream.
export function turnEffects(g: Game, move: Command, ally?: string, marks: number[] = []) {
  const v = battleView(g, ally);
  const cursor = { ...g };
  const aid = move === "Crew assist";
  const timing = move === "Run" || move === "Strike" ? scoreTiming(timingZones(g, move), marks) : null;
  const escaped = move === "Run" && timing?.count === 2;
  const critical = !!timing?.critical;
  const power = aid
    ? v.assist + roll(cursor, 9)
    : move === "Strike" && timing?.count
      ? v.strike + timing.bonus
      : 0;
  const hit = Math.min(v.resolve, power);
  const remaining = v.resolve - hit;
  const success = escaped || remaining === 0;
  const stamina = Math.min(4, v.stamina + (move === "Recover" ? 2 : aid || move === "Strike" ? -1 : 0));
  const heal = move === "Recover" ? Math.min(20, maxHealth(g) - g.health) : 0;
  const { scale, repeated } = counterRange(v, move);
  const target = aid ? v.helper : undefined;
  const damage = success
    ? 0
    : Math.min(
        target ? target.health - 1 : g.health + heal,
        Math.ceil((v.incoming + roll(cursor, v.variation + 1)) * scale),
      );
  const action =
    move === "Run"
      ? escaped
        ? "Escaped"
        : "Caught"
      : move === "Recover"
        ? "Recover · +" + heal + " HP"
        : !hit
          ? "Miss!"
          : (critical ? "Critical hit!" : move) + " · −" + hit + " resolve";
  const reply =
    (repeated ? "Heavy counter" : "Counter") +
    " · " +
    (target?.name ?? "You") +
    " −" +
    damage +
    " HP" +
    (target && target.health - damage < 70 ? " · Injured" : "");
  return {
    move,
    hit,
    critical,
    remaining,
    stamina,
    heal,
    damage,
    success,
    escaped,
    action,
    reply,
    rng: cursor.rng,
  };
}

export function takeTurn(g: Game, a: Extract<Action, { type: "battle" }>) {
  const e = g.encounter;
  if (
    !e ||
    !(e.timed || e.meter || e.scene) ||
    (e.meter?.round ?? 1) !== a.round ||
    !commands.includes(a.move)
  )
    return false;
  const v = battleView(g, a.ally);
  const { move, marks = [] } = a;
  if (!Array.isArray(marks) || !marks.every((n) => Number.isInteger(n) && n >= 0 && n <= 1000))
    return false;
  if (move === "Run" || move === "Strike") {
    const zones = timingZones(g, move);
    if (
      marks.length > zones.length ||
      !scoreTiming(zones, marks).done ||
      (marks.length === 3 && scoreTiming(zones, marks.slice(0, 2)).done)
    )
      return false;
  } else if (marks.length) return false;
  const aid = move === "Crew assist";
  if ((aid || move === "Strike") && !v.stamina) return false;
  if (aid && (!v.helper || (a.ally !== undefined && a.ally !== v.helper.id))) return false;
  const { rng, stamina, remaining, success, escaped, heal, damage, action, reply } = turnEffects(
    g,
    move,
    a.ally,
    marks,
  );
  if (move === "Run" && !escaped && e.kind === "collector" && g.collection) {
    g.collection.failedRuns = Math.min(maxRunFailures, v.failedRuns + 1);
  }
  g.rng = rng;
  g.health += heal;
  if (damage) {
    if (aid && v.helper) {
      v.helper.health -= damage;
      e.affected.push(reply);
      record(g, v.helper.history, e.title + " · " + reply);
    } else {
      g.health -= damage;
      g.stats.injuries++;
    }
  }
  const last = damage ? action + " · " + reply : action;
  if (success || !g.health || v.round === roundLimit) {
    const verdict = escaped
      ? ""
      : success
        ? " · Cleared"
        : g.health
          ? " · Out of rounds"
          : " · Defeated";
    return resolve(g, 1, {
      mode: "timing",
      success,
      escaped,
      result: "Round " + v.round + " · " + last + verdict,
    });
  }
  delete e.timed;
  delete e.scene;
  e.meter = {
    round: v.round + 1,
    lastMove: move,
    opponents: v.opponents,
    resolve: remaining,
    stamina,
    intent: roll(g, 3),
    last,
  };
  g.message = last;
  return true;
}
