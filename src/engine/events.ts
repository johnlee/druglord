import type { Game, Encounter } from "./types";
import { balance as b, cities } from "./data";
import {
  active,
  clamp,
  credits,
  diff,
  entry,
  record,
  maxHealth,
  random,
  roll,
  strength,
  threat,
  pick,
  capacity,
  recruit,
  used,
} from "./core";

const rules = b.incident;
export function incident(g: Game, kind: Encounter["kind"]): Encounter {
  const local = ["Velvet", "Indigo", "Amber", "Silver", "Glass", "Quiet"][(g.city + roll(g, 6)) % 6];
  const title =
    kind === "police"
      ? threat(g) + " · Meridian inquiry"
      : local +
        " " +
        pick(g, ["Echo", "Lanterns", "Orbit", "Tide", "Chorus"]) +
        " · " +
        cities[g.city].name;
  const danger = Math.round(
    (rules.base[kind] + g.heat * rules.heat + Math.min(g.day, b.legendary) * rules.day) *
      b.risk[diff(g)],
  );
  return {
    kind,
    title,
    danger,
    participants: active(g).map((n) => g.npcs.indexOf(n)),
    round: 1,
    before: g.health,
    loss: 0,
    affected: [],
    items: 0,
    startHeat: g.heat,
  };
}
export function rescue(g: Game) {
  const [, chance, percent] = b.second.findLast(([day]) => day <= g.day)!;
  const crew = active(g);
  const loyalty = crew.reduce((s, n) => s + n.loyalty, 0) / Math.max(1, crew.length);
  return {
    chance: g.cooldown
      ? 0
      : Math.min(b.rescueCap, chance + Math.floor(strength(g) / 100) + Math.floor(loyalty / 20)),
    hp: Math.ceil((maxHealth(g) * percent) / 100),
  };
}
function secondChance(g: Game, e: Encounter) {
  const { chance, hp } = rescue(g);
  if (chance) g.stats.checks++;
  if (!chance || random(g) * 100 >= chance) {
    g.ending = "Died · " + e.title;
    return chance ? "Second Chance failed (" + chance + "%)" : "Second Chance on cooldown";
  }
  const stories = ["Against All Odds · A stranger stays until help arrives."];
  const veteran = active(g).find((n) => n.days >= 25 && n.loyalty >= 90);
  if (veteran)
    stories.push(veteran.name + " calls in a favor after " + veteran.days + " days together.");
  if (g.rank >= 3) stories.push("Emergency coverage comes through just in time.");
  if (g.rank === 4) stories.push("Your private medical team answers the call.");
  if (g.day >= 100) stories.push("Miracle Recovery · The lights come back into focus.");
  if (g.day >= 200) stories.push("Untouchable · You wake to voices in the corridor.");
  if (g.day >= b.legendary) stories.push("Living Legend · An old friend waits at your bedside.");
  const fee = Math.min(g.cash, b.hospital * (1 + g.rank));
  g.cash -= fee;
  e.loss += fee;
  g.stats.rescues++;
  g.health = hp;
  g.cooldown = b.cooldown;
  g.recovery = 1;
  return (
    "Second Chance (" +
    chance +
    "%) · " +
    pick(g, stories) +
    " Restored " +
    hp +
    " from zero · " +
    credits(fee) +
    " · 1 recovery day"
  );
}
export function options(g: Game) {
  const e = g.encounter!;
  const power = strength(g);
  const fine = Math.ceil((g.cash + g.bank) * rules.fine) + e.danger * 2;
  const damage = Math.max(4, Math.round(e.danger * (1 - power * rules.damageReduction)));
  const chance = clamp(
    Math.round(
      rules.baseChance -
        e.danger * rules.dangerPenalty +
        power * rules.powerBonus +
        rules.roundBonus * (e.round - 1),
    ),
    12,
    92,
  );
  return {
    fine,
    damage,
    chance,
    support: Math.min(95, chance + rules.crewBonus),
    crewDamage: Math.ceil(damage * rules.crewDamage),
  };
}
function casualty(g: Game, e: Encounter) {
  const n = pick(g, active(g));
  if (!n) return;
  const damage = Math.min(n.health, Math.max(12, 55 + roll(g, 70) - n.resilience - g.equipment * 3));
  n.health = clamp(n.health - damage);
  let note = "−" + damage + " health";
  if (!n.health) {
    n.cause = e.title + " · day " + g.day;
    n.hired = false;
    note = "died · " + n.cause;
    entry(g, n.name + " died", n.cause, "Organization", "p" + n.portrait);
    g.npcs.push(recruit(g, g.npcs.length, n.rank));
    const lost = capacity(g);
    if (lost) note += " · " + lost;
  } else if (e.kind === "police" && random(g) < rules.detain) {
    n.detained = 2;
    note += " · detained 2 days";
  }
  record(g, n.history, e.title + " · " + note);
  e.affected.push(n.name + " " + note);
}
export function resolve(g: Game, id: number) {
  const e = g.encounter!;
  const police = e.kind === "police",
    support = id === 2;
  if (id > 2 || (support && !active(g).length)) return;
  const { fine, damage, chance, support: boost, crewDamage } = options(g);
  const success = id !== 0 && random(g) * 100 < (support ? boost : chance);
  const before = used(g);
  let result = success
    ? e.round === 1
      ? "Cleared"
      : "Cleared after " + e.round + " rounds"
    : id === 0
      ? "Penalty accepted"
      : "Setback";
  if (!success) {
    const loss = id === 0 ? fine : Math.min(g.cash, Math.ceil(fine * rules.failure));
    e.loss += loss;
    g.cash -= loss;
    const item = g.inventory.findIndex(Boolean);
    if (item >= 0) g.inventory[item] -= Math.ceil(g.inventory[item] / (id === 0 ? 3 : 5));
    if (id !== 0) {
      const hit = Math.min(g.health, support ? crewDamage : damage);
      g.health -= hit;
      g.stats.injuries++;
      result += " · −" + hit + " health";
      if (active(g).length && random(g) < (support ? rules.crewRisk : rules.soloRisk)) casualty(g, e);
    }
    e.items += before - used(g);
    if (police && (!id || (g.health > 0 && e.round === b.rounds))) {
      g.arrests++;
      g.prison = Math.min(g.arrests, b.maxPrison);
      result += " · Arrest " + g.arrests + " · Imprisoned " + g.prison + " d";
      record(g, g.crimes, e.title + " · " + result);
    }
    if (id && g.health > 0 && e.round < b.rounds) {
      e.round++;
      g.message = result + " · Lost " + credits(loss) + " · " + e.items + " units lost so far";
      return;
    }
  }
  const recovery = g.health === 0 ? secondChance(g, e) : "";
  for (const i of e.participants) if (!g.npcs[i].cause) g.npcs[i].survived++;
  g.stats[e.kind]++;
  g.heat = clamp(g.heat - (success ? rules.clearHeat : rules.penaltyHeat));
  g.heatNote = e.title + " · " + e.startHeat + " → " + g.heat;
  g.xp += b.encounterXP;
  const first = g.stats[e.kind] === 1;
  const title = (first ? "First " : "") + (police ? "Police" : "Gang") + " encounter · " + e.title;
  const detail = [
    result,
    e.loss >= b.majorLoss ? "Major financial loss" : "",
    "Health " + e.before + " → " + g.health,
    e.before - g.health >= 40 || recovery ? "Serious injury" : "",
    ...e.affected,
    "Lost " + credits(e.loss) + " · " + e.items + " units",
    "Heat " + e.startHeat + " → " + g.heat,
    recovery,
    !g.prison && !recovery ? "No days lost" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  entry(
    g,
    title,
    detail,
    "Encounters",
    recovery && g.health ? "hospital" : first || g.prison || recovery ? e.kind : "",
  );
  g.report = title + " — " + detail;
  g.message = g.report;
  g.encounter = null;
}
