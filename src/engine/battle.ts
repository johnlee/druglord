import { active, clamp, maxHealth, record, roll } from "./core";
import { ratings, resolve } from "./events";
import type { Game, Action, BattleState, Command } from "./types";

export const roundLimit = 8;
export const commands: Command[] = ["Strike", "Guard", "Recover", "Crew assist", "Run"];
export const intents = ["Winding up", "Pressing forward", "Catching breath"];
export const resolveLimit = (danger: number, opponents: number) =>
  36 + opponents * 10 + Math.min(32, Math.floor(danger / 3));

// An opening preview never draws from the career stream. After the first command,
// the original group size persists even as the opposing side loses resolve.
function opening(g: Game): BattleState {
  const e = g.encounter!;
  const opponents =
    e.kind === "collector"
      ? 1 + (g.collection?.stage ?? 0)
      : clamp(1 + Math.floor(e.danger / 36) + (g.rng % 2), 1, 5);
  return {
    opponents,
    resolve: resolveLimit(e.danger, opponents),
    stamina: 3,
    intent: (g.rng >>> 8) % 3,
    last: "",
  };
}
export function battleView(g: Game, ally?: string) {
  const e = g.encounter!;
  const state = e.battle ?? opening(g);
  const limit = resolveLimit(e.danger, state.opponents);
  const standing = Math.ceil((state.opponents * state.resolve) / limit);
  const crew = active(g);
  const helper = crew.find((n) => n.id === ally) ?? crew[0];
  const { power, resilience } = ratings(g, e.kind, crew);
  const strike = 14 + g.rank + Math.floor((18 * power) / (250 + power));
  const assist = helper
    ? Math.round(11 + ((helper.strength + helper.level) * helper.loyalty * helper.health) / 16000)
    : 0;
  const odds = clamp(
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
  const incoming = Math.round(
    (5 +
      e.danger * 0.18 +
      2 * (standing - 1) +
      [10, 5, 0][state.intent] +
      Math.max(0, e.round - 4) * 3) *
      (1 - (0.56 * resilience) / (260 + resilience)),
  );
  return { ...state, limit, standing, crew, helper, strike, assist, odds, incoming };
}
export function counterRange(v: ReturnType<typeof battleView>, move?: Command) {
  const repeated = move === v.lastMove && (move === "Strike" || move === "Crew assist");
  const scale = move === "Guard" ? 0.25 : repeated ? 1.5 : 1;
  return {
    repeated,
    scale,
    low: Math.ceil(v.incoming * scale),
    high: Math.ceil((v.incoming + 6) * scale),
  };
}

// Playback and settlement share the exact same rolls. Reading a turn never advances the live stream.
export function turnEffects(g: Game, move: Command, ally?: string) {
  const v = battleView(g, ally);
  const cursor = { ...g };
  const aid = move === "Crew assist";
  const result = move === "Run" ? roll(cursor, 100) + 1 : 0;
  const escaped = move === "Run" && result <= v.odds;
  const hit =
    aid || move === "Strike" ? Math.min(v.resolve, (aid ? v.assist : v.strike) + roll(cursor, 9)) : 0;
  const remaining = v.resolve - hit;
  const success = escaped || remaining === 0;
  const stamina = Math.min(
    4,
    v.stamina + (move === "Recover" ? 2 : move === "Guard" ? 1 : aid || move === "Strike" ? -1 : 0),
  );
  const heal = move === "Recover" ? Math.min(20, maxHealth(g) - g.health) : 0;
  const { scale, repeated } = counterRange(v, move);
  const target = aid ? v.helper : undefined;
  const damage = success
    ? 0
    : Math.min(
        target ? target.health - 1 : g.health + heal,
        Math.ceil((v.incoming + roll(cursor, 7)) * scale),
      );
  const action =
    move === "Run"
      ? "Rolled " + result + " / " + v.odds + " · " + (escaped ? "Escaped" : "Caught")
      : move === "Guard"
        ? "Guard · 75% blocked"
        : move === "Recover"
          ? "Recover · +" + heal + " HP"
          : move + " · −" + hit + " resolve";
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
    result,
    odds: v.odds,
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
  if (!e || e.round !== a.round || !commands.includes(a.move)) return false;
  const v = battleView(g, a.ally);
  const { move } = a;
  const aid = move === "Crew assist";
  if ((aid || move === "Strike") && !v.stamina) return false;
  if (aid && (!v.helper || (a.ally !== undefined && a.ally !== v.helper.id))) return false;
  const { rng, stamina, remaining, success, escaped, heal, damage, action, reply } = turnEffects(
    g,
    move,
    a.ally,
  );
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
  if (success || !g.health || e.round === roundLimit) {
    const verdict = escaped
      ? ""
      : success
        ? " · Cleared"
        : g.health
          ? " · Out of rounds"
          : " · Defeated";
    return resolve(g, 1, { success, escaped, result: "Round " + e.round + " · " + last + verdict });
  }
  e.battle = {
    lastMove: move,
    opponents: v.opponents,
    resolve: remaining,
    stamina,
    intent: roll(g, 3),
    last,
  };
  e.round++;
  g.message = last;
  return true;
}
