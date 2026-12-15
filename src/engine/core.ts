import { aprBasisPoints, interestDivisor, payByRank } from "./benchmarks";
import { holding } from "./portfolio";
import { recentArrivals } from "./travel";
import type { Game, NPC, Entry } from "./types";
import { balance as b, assets, cities, difficulties, threats, ranks, chapters, goods } from "./data";
const { min, max, round, floor } = Math;
export const clamp = (x: number, lo = 0, hi = 100) => min(hi, max(lo, x));
export const diff = (g: Game) => difficulties.indexOf(g.difficulty);
export const encounterRisk = (difficulty: string) =>
  b.risk[difficulties.indexOf(difficulty === "Extreme" ? "Hard" : difficulty)];
export function random(g: Game) {
  let x = g.rng;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (g.rng = x >>> 0) / 4294967296;
}
export const roll = (g: Game, n: number) => floor(random(g) * n);
export const pick = <T>(g: Game, a: T[]) => a[roll(g, a.length)];
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
export function record(g: Game, a: string[], line: string, cap = 500) {
  a.unshift("Day " + g.day + " · " + line);
  if (a.length > cap) a.pop();
}
export const used = (g: Game) => sum(g.inventory);
export const sellPrice = (g: Game, id: number, price = g.prices[id]) =>
  floor(price * (1 - b.spread - b.spreadAdjustment[diff(g)]));
export const worth = (g: Game) =>
  g.cash +
  g.bank -
  g.debt +
  sum(g.inventory.map((q, i) => q * sellPrice(g, i))) +
  sum(g.values.map((v, i) => g.assets[i] * v));
export const threat = (g: Game) => threats[min(4, floor(g.heat / 20))];
export const creditTiers = [
  [0, b.loan, b.capacity],
  [0, 10000, 100],
  [0, 15000, 150],
  [0, 20000, 200],
  [0, 30000, 250],
  [0, 50000, 300],
  [1, 100000, 500],
  [2, 200000, 1000],
  [3, 400000, 2500],
  [3, 800000, 5000],
  [4, 1000000, 10000],
].map(([rank, limit, base], count) => ({ rank, limit, base, count }));
export function earned(g: Game) {
  return creditTiers.filter((t) => t.rank <= g.rank && t.count <= g.repayments).at(-1)!;
}
export const credit = (g: Game) => max(b.rankCredit[g.rank], earned(g).limit);
export const availableCredit = (g: Game) => max(0, credit(g) - g.debt);
export const rankXP = (difficulty: number, rank: number) => round(b.xp[rank] * b.progress[difficulty]);
export const turnsNeeded = (g: Game) => b.turns[diff(g)];
export const canRetire = (g: Game) => g.legacyRetirement || g.day - 1 >= b.retirementTurns;
export const victoryCash = (g: Pick<Game, "rank">, mode: "timing" | "street") =>
  b.victoryCash[g.rank] * (mode === "street" ? 2 : 1);
export function finalProgress(g: Game) {
  const goal = rankXP(diff(g), 4),
    turns = turnsNeeded(g);
  return g.rank === 4
    ? "Druglord · Rank earned"
    : "Druglord · " +
        g.xp +
        "/" +
        goal +
        " XP · " +
        (g.day - 1) +
        "/" +
        turns +
        " turns" +
        (g.xp >= goal && g.day <= turns
          ? " · " + (turns - g.day + 1) + (turns === g.day ? " turn left" : " turns left")
          : "");
}
export const nextXP = (g: Game) => rankXP(diff(g), min(4, g.rank + 1));
export const team = (g: Game) => g.npcs.filter((n) => n.hired);
export const status = (n: NPC) =>
  n.cause
    ? "Deceased"
    : n.detained
      ? "Detained"
      : n.health < 70
        ? "Injured"
        : n.hired
          ? "Active"
          : "Available";
export const active = (g: Game) => team(g).filter((n) => status(n) === "Active");
export const contribution = (n: NPC) =>
  Math.round(((n.strength + n.resilience + n.level) * n.health * n.loyalty) / 10000);
export const strength = (g: Game) =>
  min(1000, sum(active(g).map(contribution)) + g.equipment * b.gearPower);
export const position = (power: number) =>
  power >= 950 ? 1 : power >= 650 ? 2 + floor((949 - power) / 34) : 11 + floor((649 - power) * 1.5);
export const maxHealth = (g: Game) => b.maxHealth[g.rank];
export const condition = (g: Game) =>
  g.health === 0
    ? "Deceased"
    : g.health < maxHealth(g) * 0.3
      ? "Critical"
      : g.health < maxHealth(g) * 0.7
        ? "Injured"
        : "Stable";
export const restricted = (g: Game) => !!(g.prison || g.recovery || g.journey);
export const dollars = (x: number) => (x < 0 ? "−$" : "$") + Math.abs(round(x)).toLocaleString("en-US");
export function ledger(g: Game) {
  const payroll = sum(team(g).map((n) => n.wage));
  const numerator =
    Math.min(g.debt, Math.ceil((b.interestCap * interestDivisor) / aprBasisPoints)) * aprBasisPoints +
    (g.interestRemainder ?? 0);
  const interest = min(b.interestCap, floor(numerator / interestDivisor));
  const interestRemainder = interest === b.interestCap ? 0 : numerator % interestDivisor;
  const income = sum(assets.map((a, i) => g.assets[i] * holding(g, i).income));
  const upkeep = sum(assets.map((a, i) => g.assets[i] * a.upkeep));
  const overhead = cities[g.city].expense;
  const net = income - payroll - upkeep - overhead - interest;
  return { payroll, interestRemainder, interest, income, upkeep, overhead, net };
}
export function odds(heat: number, difficulty: string) {
  const [p, h] = b.danger[floor(clamp(heat) / 20)],
    scale = min(encounterRisk(difficulty), 100 / (p + h));
  return { police: round(p * scale * 100) / 100, gang: round(h * scale * 100) / 100 };
}
export const collectionDue = (g: Game) => g.collection?.due ?? g.day + b.collectionGrace;
export function preview(g: Game, action = "advance", days = 1, heat = g.heat, elapsed = 1) {
  const hospital = action === "hospital",
    rest = action === "rest";
  const collector =
    g.debt > 0 && collectionDue(g) <= g.day + elapsed && days <= 1 && g.prison + g.recovery <= 1;
  const eligible = !(collector || hospital || g.prison || g.recovery || days > 1);
  const riskHeat = clamp(heat - (rest ? b.restCooling : 0));
  const { police, gang } = eligible ? odds(riskHeat, g.difficulty) : { police: 0, gang: 0 };
  const travelBonus =
    eligible && (action === "travel" || g.journey) && elapsed > 0
      ? b.incident.travelBonus[recentArrivals(g, g.day + elapsed).length]
      : 0;
  const after = clamp(riskHeat - b.cooling);
  const heal = min(maxHealth(g) - g.health, hospital ? b.treatment : rest ? b.restHeal : b.healing);
  const cost = hospital ? b.hospital : action === "work" ? -b.work : 0;
  return {
    after,
    riskHeat,
    heal,
    cost,
    eligible,
    collector,
    police,
    gang: round((gang + travelBonus) * 100) / 100,
    travelBonus,
  };
}
export function tradeHeat(g: Game, q: number) {
  // Charge the difference of cumulative totals so split orders telescope exactly.
  const pressure = cities[g.city].pressure >= 4 ? b.highPressureScale : 1;
  const cost = (volume: number) => floor(b.heatScale * pressure * Math.sqrt(volume));
  return clamp(g.heat + (g.traded ? 0 : b.heatTrade) + cost(g.volume + q) - cost(g.volume));
}
export function entry(
  g: Game,
  title: string,
  detail = "",
  category: Entry["category"] = "Milestones",
  art = "",
) {
  g.timeline.push({
    day: g.day,
    city: g.city,
    rank: g.rank,
    wealth: worth(g),
    health: g.health,
    power: strength(g),
    title,
    detail,
    category,
    art,
  });
}
export function once(
  g: Game,
  title: string,
  detail = "",
  category: Entry["category"] = "Milestones",
  art = String(g.city),
) {
  if (g.milestones.includes(title)) return;
  g.milestones.push(title);
  entry(g, title, detail, category, art);
}
export const cityCount = (g: Game) => g.visited.length + (g.visited.length === 1 ? " city" : " cities");
export function chapter(g: Game) {
  if (chapters[g.day])
    once(
      g,
      chapters[g.day],
      ranks[g.rank] + " · " + cityCount(g) + " visited · " + team(g).length + " employed",
    );
  if (g.day - 1 === b.retirementTurns && !g.legacyRetirement)
    once(g, "Retirement available", "Continue playing or retire from Career.");
  unlockLegendary(g);
}
export function unlockLegendary(g: Game) {
  if (g.ending || g.day - 1 <= b.legendaryAfter || g.milestones.includes("Legendary")) return;
  once(g, "Legendary", "+" + b.legendaryRescue + " percentage points to Second Chance");
  g.legendary = true;
}
export const totalCapacity = (g: Game) =>
  earned(g).base + b.crewCapacity * team(g).length + (g.assets[0] ? b.vehicleCapacity : 0);
export function capacity(g: Game) {
  g.capacity = totalCapacity(g);
  let excess = used(g) - g.capacity;
  if (excess <= 0) return "";
  const note = "Capacity fell to " + g.capacity + " · " + excess + " excess units lost";
  for (let i = 0; excess > 0 && i < goods.length; i++) {
    const lost = min(g.inventory[i], excess);
    g.inventory[i] -= lost;
    if (!g.inventory[i]) g.basis[i] = 0;
    excess -= lost;
  }
  return note;
}
const names = [
  ["Luca Marco Pietro Enzo Paolo Matteo", "Romano Conti Rossi Russo Moretti Gallo"],
  ["Maya Lena Nina Rosa Sofia Luna", "Reyes Silva Ortiz Vega Soto Díaz"],
  ["Emi Yui Hana Mei Ren Yuki", "Sato Mori Ito Abe Kato Ono"],
  ["Elias Sara Noor Karim Omar Leila", "Haddad Khalil Saleh Mansour Nasser Daher"],
  ["Kwame Ama Kofi Yaa Kojo Adwoa", "Mensah Asare Owusu Osei Boateng Addo"],
  ["Anil Diya Rohan Asha Neha Aditya", "Rao Sharma Shah Desai Patel Mehta"],
  ["Claire Marc Anaïs Louis Hugo Jules", "Durand Bernard Petit Moreau Robert Blanc"],
  ["Evan Morgan Taylor Quinn Robin Jordan", "Hayes Reed Brooks Blake Hart Wells"],
].map((pair) => pair.map((s) => s.split(" ")));
export function identity(g: Game, i: number, existing = g.npcs) {
  const taken = new Set(existing.map((n) => n.name));
  const faces = new Set(existing.filter((n) => !n.cause).map((n) => n.portrait));
  let portrait = roll(g, 45);
  while (faces.has(portrait)) portrait = (portrait + 1) % 45;
  const [first, last] = pick(g, names);
  let name = pick(g, first) + " " + pick(g, last);
  for (let retry = 0; taken.has(name); retry++) {
    name = pick(g, first) + " " + pick(g, last);
    if (retry >= 8)
      name +=
        " " + Array.from({ length: 1 + Math.floor((retry - 8) / 8) }, () => pick(g, last)).join(" ");
  }
  return { name, portrait, id: "crew-" + i };
}
export function recruit(g: Game, i: number, rank: number): NPC {
  return {
    ...identity(g, i),
    personality: pick(g, ["Quiet", "Candid", "Loyal", "Ambitious", "Patient"]),
    loyalty: 70 + roll(g, 21),
    history: [],
    hired: false,
    rank,
    wage: payByRank[rank],
    level: 1,
    xp: 0,
    health: 100,
    strength: 10 + rank * 3 + roll(g, 4),
    resilience: 8 + rank * 2 + roll(g, 4),
    detained: 0,
    cause: "",
    days: 0,
    survived: 0,
  };
}
export function develop(g: Game) {
  for (const n of g.npcs) {
    if (n.cause) continue;
    const old = status(n);
    n.health = clamp(n.health + b.passiveCrewHeal);
    if (n.detained) n.detained--;
    if (!n.hired) continue;
    n.days++;
    if (old !== "Active" && status(n) === "Active") {
      record(g, n.history, "Returned to duty");
      entry(g, n.name + " returned to duty", "", "Organization");
    }
    if (old !== "Active") continue;
    n.loyalty = clamp(n.loyalty + 1);
    if (n.level >= b.maxLevel) continue;
    if (++n.xp >= b.levelXP) {
      n.xp = 0;
      n.level++;
      n.strength += 3;
      n.resilience += 2;
      record(g, n.history, "Promoted to level " + n.level);
      entry(g, n.name + " · Level " + n.level, "+3 strength · +2 resilience", "Organization");
    }
  }
}
