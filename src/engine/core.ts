import type { Game, NPC, Entry } from "./types";
import { balance as b, assets, cities, difficulties, threats, ranks, chapters, goods } from "./data";
const { min, max, round, floor, abs } = Math;
export const clamp = (x: number, lo = 0, hi = 100) => min(hi, max(lo, x));
export const diff = (g: Game) => difficulties.indexOf(g.difficulty);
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
export const sellPrice = (g: Game, id: number) =>
  floor(g.prices[id] * (1 - b.spread - b.spreadAdjustment[diff(g)]));
export const worth = (g: Game) =>
  g.cash +
  g.bank -
  g.debt +
  sum(g.inventory.map((q, i) => q * sellPrice(g, i))) +
  sum(g.values.map((v, i) => (g.assets[i] ? v : 0)));
export const threat = (g: Game) => threats[min(4, floor(g.heat / 20))];
export const nextXP = (g: Game) => round(b.xp[min(4, g.rank + 1)] * b.progress[diff(g)]);
export function travel(g: Game, id: number) {
  const a = cities[g.city],
    c = cities[id];
  const distance = Math.hypot(a.lat - c.lat, min(abs(a.lon - c.lon), 360 - abs(a.lon - c.lon)));
  return { cost: b.fare + round(distance * 1.8), days: distance < 75 ? 1 : 2 };
}
export function market(g: Game, reset = false) {
  const city = cities[g.city],
    d = diff(g);
  g.fx = +(city.rate * (0.9 + 0.2 * random(g))).toFixed(3);
  if (reset) g.history = goods.map(() => []);
  const shock = roll(g, goods.length);
  const shift = roll(g, 2) ? 1 : -1;
  if (!reset)
    record(g, g.news, city.name + " · " + goods[shock] + (shift === 1 ? " shortage" : " surplus"), 60);
  for (let i = 0; i < goods.length; i++) {
    const cycle = 1 + 0.12 * Math.sin(g.day / 6 + i) + 0.1 * Math.sin(g.city * 5 + i);
    const base = b.base[i] * cycle * (1 + min(0.5, 0.001 * g.day)) * (g.fx / city.rate);
    const supply = reset ? 0 : clamp((g.stock[i] - 20) * 0.007, -0.15, 0.15);
    g.shocks[i] = (reset ? 0 : g.shocks[i] * 0.45) + (shock === i ? shift * 0.32 : 0);
    const noise = (random(g) * 2 - 1) * b.volatility[d];
    const quote = base * clamp(1 + noise + g.shocks[i] - supply, 0.45, 1.65);
    const memory = g.history[i].length ? b.priceMemory : 0;
    g.prices[i] = max(15, round(memory * (g.prices[i] ?? 0) + (1 - memory) * quote));
    g.stock[i] = clamp(12 + roll(g, 21) - round(22 * g.shocks[i]), 2, 50);
    g.history[i].push(g.prices[i]);
    if (g.history[i].length > 60) g.history[i].shift();
  }
}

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
export const credits = (x: number) => "₡" + round(x).toLocaleString("en-US");
export function ledger(g: Game) {
  const payroll = sum(team(g).map((n) => n.wage));
  const interest = min(b.interestCap, Math.ceil(g.debt * b.interest));
  const income = sum(assets.map((a, i) => (g.assets[i] ? a.income : 0)));
  const upkeep = sum(assets.map((a, i) => (g.assets[i] ? a.upkeep : 0)));
  const overhead =
    cities[g.city].expense +
    9 * g.rank +
    min(b.highWorthCap, floor(max(0, worth(g) - b.highWorthThreshold) * b.highWorthRate));
  const net = income - payroll - upkeep - overhead - interest;
  return { payroll, interest, income, upkeep, overhead, net };
}
export function odds(heat: number, difficulty: string) {
  const [p, h] = b.danger[floor(clamp(heat) / 20)],
    scale = min(b.risk[difficulties.indexOf(difficulty)], 100 / (p + h));
  return { police: round(p * scale * 100) / 100, gang: round(h * scale * 100) / 100 };
}
export function preview(g: Game, action = "advance", days = 1, heat = g.heat) {
  const hospital = action === "hospital",
    rest = action === "rest";
  const eligible = !(hospital || g.prison || g.recovery || days > 1);
  const riskHeat = clamp(heat - (rest ? b.restCooling : 0));
  const after = clamp(riskHeat - b.cooling);
  const heal = min(maxHealth(g) - g.health, hospital ? b.treatment : rest ? b.restHeal : b.healing);
  const cost = hospital ? b.hospital * (g.rank + 1) : action === "work" ? -b.work : 0;
  return {
    after,
    riskHeat,
    heal,
    cost,
    eligible,
    ...(eligible ? odds(riskHeat, g.difficulty) : { police: 0, gang: 0 }),
  };
}
export function tradeHeat(g: Game, q: number) {
  return clamp(
    g.heat +
      (g.traded ? 0 : b.heatTrade) +
      (1 + floor(cities[g.city].pressure / 4)) *
        (floor((g.volume + q) / b.heatLot) - floor(g.volume / b.heatLot)),
  );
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
  if (g.day === b.legendary) g.legendary = true;
}
export function capacity(g: Game) {
  g.capacity =
    b.capacity +
    b.rankCapacity * g.rank +
    b.crewCapacity * team(g).length +
    (g.assets[0] ? b.vehicleCapacity : 0);
  let excess = used(g) - g.capacity;
  if (excess <= 0) return "";
  const note = "Capacity fell to " + g.capacity + " · " + excess + " excess units lost";
  for (let i = 0; excess > 0 && i < goods.length; i++) {
    const lost = min(g.inventory[i], excess);
    g.inventory[i] -= lost;
    excess -= lost;
  }
  return note;
}
export function recruit(g: Game, i: number, rank: number): NPC {
  const first = pick(
    g,
    "Eden Alex Rowan Sam Ray Ren Jamie Jordan Kai Taylor Val Robin Riley Morgan Quinn Jules".split(" "),
  );
  const last = pick(
    g,
    "Vale Bell Xu Cruz Park Blake Han Morse Knox Grey Duval Chen Reed Moss Song".split(" "),
  );
  let name = first + " " + last;
  if (g.npcs.some((n) => n.name === name)) name += " " + (i + 1);
  return {
    name,
    portrait: i % 12,
    personality: pick(g, ["Quiet", "Candid", "Loyal", "Ambitious", "Patient"]),
    loyalty: 70 + roll(g, 21),
    history: [],
    hired: false,
    rank,
    wage: 10 + rank * 3,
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
