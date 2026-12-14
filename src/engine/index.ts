import type { Game, Action } from "./types";
import {
  balance as b,
  assets,
  cities,
  goods,
  skills,
  ranks,
  modes,
  difficulties,
  threats,
  achievements,
  goals,
} from "./data";
import { stories, encounter, legal } from "./events";
export * from "./types";
export * from "./data";
const { min, max, round, floor, abs } = Math;
const clamp = (x: number, lo = 0, hi = 100) => min(hi, max(lo, x));
const diff = (g: Game) => difficulties.indexOf(g.difficulty);
function random(g: Game) {
  let x = g.rng;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (g.rng = x >>> 0) / 4294967296;
}
const roll = (g: Game, n: number) => floor(random(g) * n);
const pick = <T>(g: Game, a: T[]) => a[roll(g, a.length)];
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
function record(g: Game, a: string[], line: string, cap = 500) {
  a.unshift("Day " + g.day + " · " + line);
  if (a.length > cap) a.pop();
}
export const level = (g: Game, id: number) =>
  g.skills[id] + g.npcs.filter((n) => n.hired && n.skill === skills[id]).length;
export const used = (g: Game) => sum(g.inventory);
export const sellPrice = (g: Game, id: number) =>
  floor(g.prices[id] * (1 - b.spread - b.spreadAdjustment[diff(g)] + level(g, 0) * 0.01));
export const worth = (g: Game) =>
  g.cash +
  g.bank -
  g.debt +
  sum(g.inventory.map((q, i) => q * sellPrice(g, i))) +
  sum(g.values.map((v, i) => (g.assets[i] ? v : 0)));
export const expenses = (g: Game) =>
  floor(max(0, worth(g) - b.highWorthThreshold) * b.highWorthRate) +
  round(
    (cities[g.city].expense +
      g.rank * 9 +
      sum(g.npcs.map((n) => (n.hired ? n.wage : 0))) +
      sum(assets.map((a, i) => (g.assets[i] ? a.upkeep : 0)))) *
      (1 - level(g, 2) * 0.04),
  ) -
  sum(assets.map((a, i) => (g.assets[i] ? a.income : 0)));
export const threat = (g: Game) => threats[min(4, floor(g.heat / 20))];
export const nextXP = (g: Game) => round(b.xp[min(4, g.rank + 1)] * b.progress[diff(g)]);
export function travel(g: Game, id: number) {
  const a = cities[g.city],
    c = cities[id];
  const distance = Math.hypot(a.lat - c.lat, min(abs(a.lon - c.lon), 360 - abs(a.lon - c.lon)));
  return { cost: b.fare + round(distance * 1.8), days: distance < 75 ? 1 : 2 };
}
export const met = (g: Game, goal: string) =>
  [!g.limit || g.day >= g.limit, worth(g) >= 10000, g.reputation >= 40, g.influence >= 20, g.rank === 4][
    goals.indexOf(goal)
  ] ?? false;
function market(g: Game, reset = false) {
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
export function newGame(
  seed: string,
  mode = "Classic",
  difficulty = "Normal",
  selectedGoals = goals.slice(0, 2),
): Game {
  const d = difficulties.indexOf(difficulty);
  if (d < 0 || !modes.includes(mode) || !selectedGoals.every((x) => goals.includes(x)))
    throw Error("Invalid campaign");
  let rng = 2166136261;
  for (const c of seed) rng = Math.imul(rng ^ c.charCodeAt(0), 16777619) >>> 0;
  const g: Game = {
    version: 1,
    seed,
    rng: rng || 1,
    mode,
    difficulty,
    day: 1,
    limit: b.limit[modes.indexOf(mode)],
    city: 0,
    visited: [0],
    cash: b.cash[d],
    bank: 0,
    debt: b.debt,
    health: 100,
    reputation: 0,
    influence: 0,
    heat: 0,
    capacity: b.capacity,
    xp: 0,
    rank: 0,
    skills: skills.map(() => 0),
    points: 0,
    impact: 0,
    inventory: goods.map(() => 0),
    prices: [],
    stock: [],
    history: [],
    worthHistory: [],
    assets: assets.map(() => false),
    values: assets.map((a) => a.price),
    npcs: [],
    factions: [],
    log: [],
    news: [],
    crimes: [],
    achievements: [],
    unlocked: [],
    transactions: [],
    encounter: null,
    ending: null,
    message: "",
    cooldown: stories.map(() => 0),
    due: [],
    traded: false,
    volume: 0,
    supported: [],
    turnover: 0,
    arrests: 0,
    fx: 1,
    shocks: [],
    goals: selectedGoals.length ? [...selectedGoals] : [goals[0]],
  };
  const name = () =>
    pick(
      g,
      "Eden Alex Rowan Sam Ray Ren Jamie Jordan Kai Taylor Val Robin Riley Morgan Quinn Jules".split(
        " ",
      ),
    ) +
    " " +
    pick(g, "Vale Bell Xu Cruz Park Blake Han Morse Knox Grey Duval Chen Reed Moss Song".split(" "));
  const offset = roll(g, 40);
  g.factions = cities.map((_, city) => {
    const k = (city + offset) % 40;
    return {
      city,
      name:
        "Glass Night Iron Amber Blue Violet Jade Silver".split(" ")[k % 8] +
        " " +
        "Circle Club Union Order Pact".split(" ")[k % 5],
      color: "coral gold turquoise plum skyblue pink".split(" ")[roll(g, 6)],
      leader: name(),
      resources: 100 + roll(g, 800),
      influence: 10 + roll(g, 70),
      stability: 20 + roll(g, 80),
      ally: (city + 1) % 40,
      rival: (city + 2) % 40,
      relation: roll(g, 21) - 10,
      history: [],
    };
  });
  for (let i = 0; i < 12; i++) {
    const rank = i % 5;
    let person = name();
    while (g.npcs.some((n) => n.name === person)) person = name();
    g.npcs.push({
      name: person,
      portrait: i,
      personality: pick(g, ["Reserved", "Volatile", "Candid", "Loyal", "Ambitious"]),
      skill: skills[(offset + i) % 6],
      loyalty: 55 + roll(g, 40),
      reputation: roll(g, 100),
      faction: roll(g, 40),
      rank,
      wage: 18 + rank * 7,
      hired: false,
      history: [],
    });
  }
  market(g, true);
  g.worthHistory.push(worth(g));
  record(g, g.log, "Arrived in New York as a Street Hustler.");
  record(g, g.news, g.factions[0].name + " names " + g.factions[0].leader + " as its new chair.");
  return g;
}
function world(g: Game) {
  for (const f of g.factions) {
    const rival = g.factions[f.rival];
    const swing = roll(g, 13) - 6 + Math.sign(g.factions[f.ally].resources - rival.resources);
    f.resources = clamp(f.resources + 5 * swing, 0, 2000);
    f.influence = clamp(f.influence + Math.sign(swing));
    f.stability = clamp(f.stability + roll(g, 9) - 4 - (f.resources === 0 ? 5 : 0));
  }
  const f = pick(g, g.factions),
    r = g.factions[f.rival];
  f.stability -= 18;
  r.resources += 24;
  const collapse = f.stability <= 0;
  if (collapse) {
    f.leader = pick(g, g.npcs).name;
    f.stability = 65;
    f.resources = 250;
    f.relation = Math.trunc(f.relation / 2);
  }
  const line =
    cities[f.city].name +
    " · " +
    f.name +
    (collapse ? " reorganizes under " + f.leader : " split strengthens " + r.name);
  record(g, f.history, line, 20);
  record(g, g.news, line, 60);
  for (let i = 0; i < assets.length; i++)
    g.values[i] = clamp(
      round(g.values[i] * (0.95 + 0.1 * random(g))),
      assets[i].price * 0.6,
      assets[i].price * 2,
    );
}
function tick(g: Game, allow = true) {
  g.cash -= expenses(g);
  g.debt += Math.ceil(g.debt * b.interest);
  g.heat -= 2;
  g.xp += b.dailyXP;
  g.traded = false;
  g.volume = 0;
  g.supported = [];
  if (g.assets[4]) g.reputation = min(100, g.reputation + 1);
  const team = g.npcs.filter((n) => n.hired);
  for (const n of team)
    n.loyalty = clamp(
      n.loyalty + level(g, 1) - (g.heat > 50 ? 3 : 1) + (n.personality === "Loyal" ? 1 : 0),
    );
  if (team.length >= 3 && team.every((n) => n.loyalty < 10))
    g.ending = "Defeat · Organization collapsed";
  if (g.limit && g.day === g.limit) {
    g.ending ??= "Deadline";
    return;
  }
  g.day++;
  market(g);
  world(g);
  g.worthHistory.push(worth(g));
  if (g.worthHistory.length > 365) g.worthHistory.shift();
  if (!allow || g.ending) return;
  if (g.rank > 1 && g.heat >= 60 && random(g) < 0.2) {
    const damage = max(1, round(g.rank * 2 * b.risk[diff(g)]) - level(g, 3));
    g.health -= damage;
    record(g, g.log, "Sustained pressure · health −" + damage);
  }
  const npc = pick(
    g,
    g.npcs.filter((n) => n.rank <= g.rank),
  );
  const due = g.due.findIndex((x) => x.day <= g.day);
  if (due >= 0) {
    const x = g.due.splice(due, 1)[0];
    g.encounter = encounter(g, x.event, x.npc);
  } else if (g.heat > 18 && random(g) < (g.heat + g.reputation * 0.08) * 0.005 * b.risk[diff(g)])
    g.encounter = encounter(g, legal, npc.portrait);
  else if (random(g) < b.frequency[diff(g)]) {
    const pool = stories
      .map((_, i) => i)
      .filter((i) => g.cooldown[i] < g.day && i < 18 + g.rank * 2 && (i + g.city) % 4 !== 0);
    if (pool.length) {
      const id = pick(g, pool);
      g.cooldown[id] = g.day + 10;
      g.encounter = encounter(g, id, npc.portrait);
    }
  }
}
function resolve(g: Game, choice: number) {
  const e = g.encounter!;
  const n = g.npcs[e.npc];
  g.encounter = null;
  let result = "";
  if (e.id === legal) {
    if (!choice) {
      const fine = Math.ceil(0.12 * (g.cash + g.bank));
      g.cash -= fine;
      g.heat -= 15;
      g.reputation -= 4;
      result = "Settlement · paid " + fine + ", lost 4 reputation";
    } else if (random(g) < (0.2 + g.heat * 0.006) * b.risk[diff(g)] - 0.04 * level(g, 5)) {
      g.arrests++;
      g.reputation = max(0, g.reputation - 10);
      g.heat -= 25;
      g.cash -= Math.ceil(0.22 * (g.cash + g.bank));
      const i = g.assets.lastIndexOf(true);
      if (i >= 0) {
        g.assets[i] = false;
        if (i === 0) {
          g.capacity -= 8;
          let excess = used(g) - g.capacity;
          for (let j = 0; excess > 0 && j < g.inventory.length; j++) {
            const lost = min(g.inventory[j], excess);
            g.inventory[j] -= lost;
            excess -= lost;
          }
        }
      }
      result =
        "Arrest · lost 22% liquid funds, 10 reputation" + (i >= 0 ? " and " + assets[i].name : "");
      if (g.arrests >= b.maxArrests) g.ending = "Defeat · Long-term imprisonment";
      else tick(g, false);
    } else {
      g.heat -= 12;
      result = "Cleared · −12 heat";
    }
    record(g, g.crimes, result);
  } else if (e.id > legal) {
    if (choice) {
      g.cash += 420;
      result = "Received 420 credits";
    } else {
      g.impact += 8;
      g.influence += 4;
      result = "Community +8, influence +4";
    }
  } else if (!choice) {
    g.cash -= stories[e.id][3];
    g.reputation += 5;
    g.impact += e.id < 6 ? 8 : 2;
    n.loyalty += 8;
    g.factions[n.faction].relation = min(100, g.factions[n.faction].relation + 3);
    result = "Reputation +5, loyalty +8";
    if (
      random(g) <
      0.45 + level(g, 5) * 0.04 + g.factions[n.faction].relation * 0.001 + (n.loyalty - 65) * 0.002
    ) {
      g.due.push({ day: g.day + 2, event: legal + 1, npc: e.npc });
      result += " · reply due in two days";
    }
  } else if (choice === 1) {
    g.influence += 4;
    n.loyalty -= 6;
    result = "Influence +4, loyalty −6";
  } else if (choice === 2) {
    switch (e.id % 6) {
      case 0:
        g.health -= 5;
        g.impact += 6;
        result = "Health −5, community +6";
        break;
      case 1:
        g.reputation += 4;
        g.heat += 4;
        result = "Reputation +4, heat +4";
        break;
      case 2:
        for (const member of g.npcs.filter((x) => x.hired)) member.loyalty = clamp(member.loyalty - 3);
        g.impact += 6;
        result = "Community +6, staff loyalty −3";
        break;
      case 3:
        g.influence -= 3;
        n.loyalty += 10;
        result = "Influence −3, loyalty +10";
        break;
      case 4: {
        const f = g.factions[g.city];
        const delta = random(g) < 0.45 + level(g, 5) * 0.04 + f.relation * 0.002 ? 10 : -6;
        f.relation = clamp(f.relation + delta, -100);
        result =
          f.name + (delta > 0 ? " accepted the vote · trust +10" : " rejected the vote · trust −6");
        record(g, f.history, result, 20);
        break;
      }
      case 5:
        g.reputation -= 3;
        g.impact += 4;
        n.loyalty += 6;
        result = "Reputation −3, community +4, loyalty +6";
        break;
    }
  } else {
    n.loyalty -= 2;
    g.impact--;
    result = "Loyalty −2, community −1";
    if (e.id >= 12 && random(g) < 0.4) {
      const loss = max(0, round(10 * b.risk[diff(g)]) - level(g, 3));
      g.health -= loss;
      result += ", health −" + loss;
    }
  }
  n.loyalty = clamp(n.loyalty);
  record(g, n.history, e.title + " · " + result, 40);
  g.xp += b.encounterXP;
  g.message = e.title + " · " + result;
}
function settle(g: Game) {
  if (g.cash < 0) {
    const draw = min(g.bank, -g.cash);
    g.bank -= draw;
    g.cash += draw;
    g.debt -= g.cash;
    g.cash = 0;
  }
  g.heat = clamp(g.heat);
  g.reputation = clamp(g.reputation);
  g.influence = clamp(g.influence);
  g.health = clamp(g.health);
  while (g.rank < 4 && g.xp >= nextXP(g)) {
    g.rank++;
    g.capacity += 5;
    g.points += 2;
    const line = "Promoted to " + ranks[g.rank] + " · +2 skill points";
    g.message += " · " + line;
    record(g, g.news, line);
  }
  const win = g.goals.every((goal) => met(g, goal));
  if (g.health === 0) g.ending = "Defeat · Health exhausted";
  else if (worth(g) <= -b.collapse) g.ending = "Defeat · Bankruptcy";
  else if (g.ending === "Deadline" || g.ending === "Retired")
    g.ending = win
      ? "Victory · Goals met"
      : g.ending === "Deadline"
        ? "Time expired · Goals missed"
        : "Retired";
  if (g.ending) g.encounter = null;
  const checks = [
    g.turnover > 0,
    g.visited.length >= 3,
    g.npcs.filter((n) => n.hired).length >= 4,
    g.impact >= 30,
    !g.debt,
    g.assets.filter(Boolean).length >= 3,
    g.reputation >= 60,
    g.rank === 4,
    g.day >= 100,
    g.bank >= 10000,
    g.heat >= 80,
    g.ending?.startsWith("Victory"),
  ];
  Object.keys(achievements).forEach((name, i) => {
    if (checks[i] && !g.achievements.includes(name)) g.achievements.push(name);
  });
  g.worthHistory[g.worthHistory.length - 1] = worth(g);
  record(g, g.log, g.message);
}
// Mutable execution for simulations. Browser callers use act to isolate React state.
export function step(g: Game, a: Action) {
  if (g.ending) return;
  const fail = (message: string) => {
    g.message = message;
  };
  if (g.encounter && a.type !== "choice") return fail("Resolve the encounter first");
  const i = "id" in a ? a.id : 0,
    q = "qty" in a ? a.qty : 1;
  if (!Number.isSafeInteger(i) || i < 0 || !Number.isSafeInteger(q) || q <= 0 || q > 1e9)
    return fail("Enter a positive whole quantity");
  const n = g.npcs[i],
    f = g.factions[i];
  switch (a.type) {
    case "buy":
    case "sell": {
      const buy = a.type === "buy";
      if (!goods[i]) return fail("Unknown item");
      const total = q * (buy ? g.prices[i] : sellPrice(g, i));
      if (buy && (g.cash < total || used(g) + q > g.capacity || g.stock[i] < q))
        return fail("Check cash, stock and capacity");
      if (!buy && g.inventory[i] < q) return fail("Insufficient holdings");
      g.cash += buy ? -total : total;
      g.inventory[i] += buy ? q : -q;
      g.stock[i] += buy ? -q : q;
      g.turnover += total;
      if (!g.traded) {
        g.traded = true;
        g.xp += b.tradeXP;
        g.reputation = min(100, g.reputation + 1);
        g.heat += g.rank > 2 ? 2 : 1;
      }
      const pressure = 1 + floor(cities[g.city].pressure / 4);
      g.heat += pressure * (floor((g.volume + q) / 10) - floor(g.volume / 10));
      g.volume += q;
      if (!g.unlocked.includes(i)) g.unlocked.push(i);
      g.message = (buy ? "Bought " : "Sold ") + q + " × " + goods[i] + " · " + total;
      record(g, g.transactions, g.message);
      break;
    }
    case "deposit":
    case "withdraw":
    case "borrow":
    case "repay":
      if (a.type === "deposit" || a.type === "repay") {
        if (g.cash < q || (a.type === "repay" && q > g.debt)) return fail("Amount exceeds balance");
        g.cash -= q;
        if (a.type === "deposit") g.bank += q;
        else g.debt -= q;
      } else if (a.type === "withdraw") {
        if (g.bank < q) return fail("Insufficient funds");
        g.bank -= q;
        g.cash += q;
      } else {
        if (g.debt + q > b.loan) return fail("Loan ceiling exceeded");
        g.debt += q;
        g.cash += q;
      }
      g.message = a.type + " · " + q;
      record(g, g.transactions, g.message);
      break;
    case "asset": {
      if (!assets[i] || assets[i].rank > g.rank) return fail("Rank locked");
      if (g.assets[i] && i === 0 && used(g) > g.capacity - 8)
        return fail("Free capacity before selling");
      if (!g.assets[i] && g.cash < g.values[i]) return fail("Insufficient funds");
      g.assets[i] = !g.assets[i];
      g.cash += g.assets[i] ? -g.values[i] : floor(0.82 * g.values[i]);
      if (i === 0) g.capacity += g.assets[i] ? 8 : -8;
      g.message = (g.assets[i] ? "Acquired " : "Sold ") + assets[i].name;
      record(g, g.transactions, g.message);
      break;
    }
    case "travel": {
      if (!cities[i] || i === g.city || cities[i].rank > g.rank)
        return fail("Choose an available destination");
      const { cost, days } = travel(g, i);
      if (g.cash < cost || (g.limit && g.day + days > g.limit))
        return fail("Insufficient funds or time");
      g.cash -= cost;
      g.city = i;
      g.history = goods.map(() => []);
      g.shocks.fill(0);
      g.stock.fill(20);
      if (!g.visited.includes(i)) {
        g.visited.push(i);
        g.influence += 2;
        g.xp += 5;
      }
      for (let j = 0; j < days && !g.ending; j++) tick(g, j === days - 1);
      g.message = "Arrived in " + cities[i].name;
      break;
    }
    case "support":
      if (!f || g.supported.includes(i) || g.cash < b.aid)
        return fail("Requires 180 credits, once per faction per day");
      g.supported.push(i);
      g.cash -= b.aid;
      g.influence += 2;
      g.reputation++;
      f.relation = clamp(f.relation + 8 + level(g, 4), -100);
      for (const contact of g.npcs)
        if (contact.faction === i) {
          contact.loyalty = clamp(contact.loyalty + 5);
          record(g, contact.history, "Backed " + f.name + " · loyalty +5", 40);
        }
      g.factions[f.rival].relation = max(-100, g.factions[f.rival].relation - 2);
      g.message = "Backed " + f.name + " · influence +2";
      record(g, f.history, g.message);
      break;
    case "hire":
    case "dismiss":
      if (!n || n.rank > g.rank || n.hired === (a.type === "hire")) return fail("Unavailable");
      if (n.hired && used(g) > g.capacity - 4) return fail("Free capacity before dismissal");
      if (!n.hired && (g.cash < 3 * n.wage || n.loyalty < 10))
        return fail("Requires loyalty ≥ 10 and three days’ pay");
      n.hired = !n.hired;
      g.capacity += n.hired ? 4 : -4;
      if (n.hired) {
        g.cash -= 3 * n.wage;
        g.influence += 2;
      } else {
        n.loyalty = max(0, n.loyalty - 12);
        g.influence -= 2;
      }
      g.message = (n.hired ? "Hired " : "Dismissed ") + n.name;
      record(g, n.history, g.message);
      break;
    case "train":
      if (!g.points || !skills[i] || g.skills[i] >= 5) return fail("Requires a point and skill below 5");
      g.points--;
      g.skills[i]++;
      g.message = skills[i] + " improved";
      break;
    case "choice":
      if (!g.encounter?.choices[i] || g.encounter.choices[i].disabled) return fail("Choice unavailable");
      resolve(g, i);
      break;
    case "rest":
      if (g.cash < b.healthCost) return fail("Requires 100 credits");
      g.cash -= b.healthCost;
      g.health += 15;
      g.heat -= 6;
      tick(g);
      g.message = "Rested · health " + min(100, g.health);
      break;
    case "advance": {
      const cost = expenses(g);
      tick(g);
      g.message = "Day settled · " + cost + " net expenses";
      break;
    }
    case "retire":
      g.ending = "Retired";
      g.message = "Left the business";
      break;
    default:
      return fail("Invalid action");
  }
  settle(g);
}
export function act(g: Game, a: Action): Game {
  const copy = structuredClone(g);
  step(copy, a);
  return copy;
}
function shape(value: unknown, sample: unknown): boolean {
  if (typeof sample === "number") return Number.isFinite(value);
  if (Array.isArray(sample))
    return Array.isArray(value) && value.length <= 500 && value.every((x) => shape(x, sample[0] ?? ""));
  if (sample && typeof sample === "object")
    return (
      !!value &&
      typeof value === "object" &&
      Object.entries(sample).every(([k, v]) => shape((value as Record<string, unknown>)[k], v))
    );
  return typeof value === typeof sample;
}
const template = newGame("template");
export function valid(input: unknown): input is Game {
  const g = input as Game;
  if (
    !g ||
    g.version !== 1 ||
    !modes.includes(g.mode) ||
    !difficulties.includes(g.difficulty) ||
    g.limit !== b.limit[modes.indexOf(g.mode)]
  )
    return false;
  if (
    !shape(
      { ...g, ending: null, encounter: null },
      { ...template, due: [{ day: 0, event: 0, npc: 0 }], unlocked: [0], supported: [0] },
    )
  )
    return false;
  const index = (x: number, n: number) => Number.isSafeInteger(x) && x >= 0 && x < n;
  const e = g.encounter;
  if (
    g.npcs.length !== 12 ||
    !index(g.city, 40) ||
    !index(g.rank, 5) ||
    !index(g.rng, 2 ** 32) ||
    !index(g.day, 1e9)
  )
    return false;
  if (
    !g.npcs.some((n) => n.rank === 0) ||
    !g.npcs.every(
      (n, i) =>
        n.portrait === i && skills.includes(n.skill) && index(n.loyalty, 101) && index(n.wage, 1e5),
    )
  )
    return false;
  if (
    !g.factions.every((f, i) => f.city === i) ||
    !g.skills.every((x) => index(x, 6)) ||
    !g.supported.every((i) => index(i, 40))
  )
    return false;
  if (
    !g.values.every((x) => index(x, 1e9) && x > 0) ||
    !g.prices.every((x) => x > 0) ||
    !g.worthHistory.length
  )
    return false;
  if (![g.heat, g.health, g.reputation, g.influence].every((x) => index(x, 101))) return false;
  if (
    e !== null &&
    (!e ||
      !index(e.npc, 12) ||
      !index(e.id, legal + 2) ||
      JSON.stringify(encounter(g, e.id, e.npc)) !== JSON.stringify(e))
  )
    return false;
  return (
    (g.ending === null || typeof g.ending === "string") &&
    g.visited.every((i) => index(i, 40)) &&
    g.unlocked.every((i) => index(i, 23)) &&
    g.goals.length > 0 &&
    g.goals.every((x) => goals.includes(x)) &&
    g.rng > 0 &&
    g.day >= 1 &&
    (!g.limit || g.day <= g.limit) &&
    g.factions.length === 40 &&
    g.skills.length === 6 &&
    g.assets.length === 5 &&
    g.values.length === 5 &&
    g.cooldown.length === stories.length &&
    [g.stock, g.prices, g.inventory, g.shocks, g.history].every((a) => a.length === 23) &&
    g.history.every((a) => a.length >= 1) &&
    g.inventory.every((x) => index(x, 1e6)) &&
    used(g) <= g.capacity &&
    g.factions.every((f) => [f.ally, f.city, f.rival].every((i) => index(i, 40))) &&
    g.npcs.every((n) => index(n.faction, 40) && index(n.portrait, 12) && index(n.rank, 5)) &&
    g.due.every((x) => index(x.npc, 12) && x.event === legal + 1) &&
    [g.cash, g.bank, g.debt, ...g.stock, ...g.prices].every((x) => Number.isSafeInteger(x) && x >= 0)
  );
}
