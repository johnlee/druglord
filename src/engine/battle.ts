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
export function takeTurn(g: Game, a: Extract<Action, { type: "battle" }>) {
  const e = g.encounter;
  if (!e || e.round !== a.round || !commands.includes(a.move)) return false;
  const v = battleView(g, a.ally);
  const { move } = a;
  const aid = move === "Crew assist";
  if ((aid || move === "Strike") && !v.stamina) return false;
  if (aid && (!v.helper || (a.ally !== undefined && a.ally !== v.helper.id))) return false;
  let { stamina, resolve: remaining } = v;
  let escaped = false;
  const notes: string[] = [move];
  if (move === "Run") {
    const result = roll(g, 100) + 1;
    escaped = result <= v.odds;
    notes.push("Rolled " + result + " / " + v.odds, escaped ? "Escaped" : "Caught");
  } else if (move === "Guard") {
    stamina = Math.min(4, stamina + 1);
  } else if (move === "Recover") {
    stamina = Math.min(4, stamina + 2);
    const heal = Math.min(20, maxHealth(g) - g.health);
    g.health += heal;
    notes.push("+" + heal + " HP");
  } else {
    stamina--;
    const hit = Math.min(remaining, (aid ? v.assist : v.strike) + roll(g, 9));
    remaining -= hit;
    notes.push("−" + hit + " resolve");
  }
  const success = escaped || remaining === 0;
  if (!success) {
    const damage = Math.ceil((v.incoming + roll(g, 7)) * (move === "Guard" ? 0.25 : 1));
    if (aid && v.helper) {
      const n = v.helper,
        hit = Math.min(n.health - 1, damage);
      n.health -= hit;
      const detail = n.name + " −" + hit + " HP" + (n.health < 70 ? " · Injured" : "");
      notes.push(detail);
      e.affected.push(detail);
      record(g, n.history, e.title + " · " + detail);
    } else {
      const hit = Math.min(g.health, damage);
      g.health -= hit;
      g.stats.injuries++;
      notes.push("−" + hit + " HP");
    }
  }
  const last = notes.join(" · ");
  if (success || !g.health || e.round === roundLimit) {
    const verdict = escaped
      ? ""
      : success
        ? " · Cleared"
        : g.health
          ? " · Out of rounds"
          : " · Defeated";
    return resolve(g, 1, { success, result: "Round " + e.round + " · " + last + verdict });
  }
  e.battle = { opponents: v.opponents, resolve: remaining, stamina, intent: roll(g, 3), last };
  e.round++;
  g.message = last;
  return true;
}
