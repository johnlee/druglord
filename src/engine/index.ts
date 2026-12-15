import type { Game, Action } from "./types";
import { balance as b, assets, cities, difficulties, goods, ranks, equipment } from "./data";
import {
  capacity,
  canRetire,
  chapter,
  dollars,
  develop,
  entry,
  ledger,
  nextXP,
  availableCredit,
  turnsNeeded,
  once,
  position,
  preview,
  random,
  record,
  recruit,
  restricted,
  sellPrice,
  strength,
  team,
  tradeHeat,
  used,
  worth,
} from "./core";
import { recentArrivals, travel } from "./travel";
export * from "./travel";
import { setup, settleScene } from "./encounter";
import { takeTurn } from "./battle";
export * from "./battle";
export * from "./encounter";
import { incident, resolve } from "./events";
import { activity, market, maxBuy } from "./markets";
import { holding, revalue } from "./portfolio";
export * from "./portfolio";
export * from "./markets";
export * from "./data";
export * from "./types";
export * from "./core";
export * from "./events";
const { min, max } = Math;
export function newGame(seed: string, difficulty = "Normal", id = seed + "-" + difficulty): Game {
  const d = difficulties.indexOf(difficulty);
  if (d < 0) throw Error("Invalid difficulty");
  let rng = 2166136261;
  for (const c of seed) rng = Math.imul(rng ^ c.charCodeAt(0), 16777619) >>> 0;
  const g: Game = {
    version: 3,
    repayments: 0,
    visits: cities.map(() => 0),
    trends: [],
    rested: [],
    events: [],
    activity: [],
    upgrades: assets.map(() => 0),
    id,
    legacy: false,
    earlier: [],
    stats: {
      peak: 0,
      best: position(0),
      power: 0,
      hires: 0,
      police: 0,
      gang: 0,
      daysInside: 0,
      rescues: 0,
      injuries: 0,
      checks: 0,
    },
    timeline: [],
    milestones: [],
    equipment: 0,
    prison: 0,
    recovery: 0,
    journey: null,
    cooldown: 0,
    legacyRetirement: false,
    legendary: false,
    report: "",
    heatNote: "No activity yet",
    strengthNote: "Start solo",
    basis: goods.map(() => 0),
    summary: "",
    seed,
    rng: rng || 1,
    difficulty,
    day: 1,
    city: 0,
    citySince: 1,
    visited: [0],
    cash: b.cash[d],
    bank: 0,
    debt: b.debt,
    health: 100,
    heat: 0,
    capacity: b.capacity,
    xp: 0,
    rank: 0,
    inventory: goods.map(() => 0),
    prices: [],
    stock: [],
    history: [],
    worthHistory: [],
    assets: assets.map(() => 0),
    values: assets.map((a) => a.price),
    npcs: [],
    log: [],
    news: [],
    crimes: [],
    unlocked: [],
    transactions: [],
    encounter: null,
    ending: null,
    message: "",
    traded: false,
    volume: 0,
    turnover: 0,
    arrests: 0,
  };
  for (let i = 0; i < 18; i++) g.npcs.push(recruit(g, i, i % 5));
  market(g);
  activity(g, "Arrived in New York");
  g.stats.peak = worth(g);
  g.worthHistory.push(worth(g));
  chapter(g);
  record(g, g.log, "Arrived in New York");
  return g;
}
function tick(g: Game, action: string) {
  const journey = g.journey;
  if (g.debt) g.collection ??= { due: g.day + b.collectionGrace, stage: 0 };
  const p = preview(g, action, journey?.remaining);
  const { payroll, income, interest, interestRemainder, upkeep, overhead, net } = ledger(g);
  const inside = g.prison > 0;
  const label = inside
    ? "Prison"
    : g.recovery
      ? "Recovery"
      : journey
        ? "Travel"
        : action === "hospital"
          ? "Hospital"
          : action === "rest"
            ? "Rest"
            : action === "work"
              ? "Work"
              : "Day settled";
  g.cash += net + interest - p.cost;
  g.debt += interest;
  g.interestRemainder = interestRemainder;
  g.health += p.heal;
  g.heatNote = label + " · cooling " + g.heat + " → " + p.after;
  g.heat = p.after;
  g.summary =
    label +
    " · Day " +
    g.day +
    " · Income " +
    dollars(income) +
    " · Payroll " +
    dollars(payroll) +
    " · Upkeep " +
    dollars(upkeep) +
    " · Overhead " +
    dollars(overhead) +
    " · Interest " +
    dollars(interest) +
    " · Net " +
    dollars(net - p.cost);
  g.message = label + " · " + dollars(net - p.cost) + " net · +" + p.heal + " health";
  if (inside) {
    g.prison--;
    g.stats.daysInside++;
    if (!g.prison) g.message = "Released · " + g.summary;
  } else if (g.recovery) g.recovery--;
  if (g.cooldown) g.cooldown--;
  g.xp += b.dailyXP;
  g.traded = false;
  g.volume = 0;
  activity(g, label + " · daily net", net - p.cost);
  record(g, g.transactions, g.summary);
  g.day++;
  develop(g);
  const origin = g.city;
  const arrival = journey && --journey.remaining === 0;
  if (g.recentArrivals || arrival) {
    const days = recentArrivals(g, g.day);
    if (arrival) days.push(g.day);
    g.recentArrivals = days.slice(1 - b.incident.travelBonus.length);
  }
  if (arrival) {
    g.city = journey.id;
    g.visits[g.city]++;
    g.citySince = g.day;
    activity(g, "Arrived in " + cities[g.city].name);
    g.journey = null;
    if (!g.visited.includes(g.city)) {
      g.visited.push(g.city);
      g.xp += b.visitXP;
    }
    g.message = "Arrived in " + cities[g.city].name + " · Fare " + dollars(journey.cost);
    if (cities[g.city].international) once(g, "First international trip", g.message);
    if (g.visited.length === 40) once(g, "All 40 cities visited", g.message);
  }
  market(g, false, arrival ? origin : undefined);
  revalue(g);
  g.worthHistory.push(worth(g));
  if (g.worthHistory.length > 365) g.worthHistory.shift();
  if (action === "hospital") entry(g, "Hospital stay", g.message, "Milestones", "hospital");
  if (p.collector) g.encounter = incident(g, "collector");
  else if (p.eligible) {
    const draw = random(g) * 100;
    if (draw < p.police) g.encounter = incident(g, "police");
    else if (draw < p.police + p.gang) {
      g.encounter = incident(g, "gang");
      // Only the extra band is a travel rival. Leave ordinary heat draws
      // unchanged and use the same single roll as a day spent in town.
      if (p.travelBonus && draw >= p.police + p.gang - p.travelBonus) {
        g.encounter.travelRank = g.rank;
        g.encounter.danger = 5 + g.rank;
        g.recentArrivals = [];
      }
    }
  }
}
function settle(g: Game, oldWorth: number, oldPower: number, a: Action, oldDay: number) {
  if (g.cash < 0) {
    const draw = min(g.bank, -g.cash);
    g.bank -= draw;
    g.cash += draw;
    g.debt -= g.cash;
    g.cash = 0;
  }
  if (g.debt) g.collection ??= { due: g.day + b.collectionGrace, stage: 0 };
  else {
    if (g.borrowedDay !== undefined) {
      if (g.day > g.borrowedDay) {
        g.repayments++;
        capacity(g);
      }
      delete g.borrowedDay;
    }
    delete g.collection;
    g.interestRemainder = 0;
  }
  while (g.rank < 4 && g.xp >= nextXP(g) && (g.rank !== 3 || g.day > turnsNeeded(g)) && !g.ending) {
    g.rank++;
    capacity(g);
    const title = "Promoted to " + ranks[g.rank];
    once(g, title, "Higher health limit, more credit options and new recruits");
    record(g, g.news, title);
    g.message += " · " + title;
  }
  const power = strength(g),
    place = position(power),
    value = worth(g);
  if (oldPower !== power)
    g.strengthNote =
      oldPower +
      " → " +
      power +
      " · " +
      (a.type === "choice" || a.type === "finishScene" || a.type === "battle"
        ? "Encounter"
        : oldDay !== g.day
          ? "Crew development and availability"
          : g.message);
  g.stats.peak = max(value, g.stats.peak);
  g.stats.power = max(power, g.stats.power);
  g.stats.best = min(place, g.stats.best);
  if (oldDay !== g.day) chapter(g);
  if (place <= 10) once(g, "World top ten", "World position #" + place, "Organization");
  if (place === 1) once(g, "World number one", "", "Organization");
  if (power === 1000) once(g, "Maximum strength", "", "Organization");
  if (g.rank === 4 && power >= b.empire) once(g, "Global Empire", "Druglord · Strength " + power);
  if (team(g).length === 15) once(g, "Maximum crew", "", "Organization");
  for (const w of b.wealth)
    if (oldWorth < w && value >= w) once(g, dollars(w) + " net worth", "", "Finances", "assets");
  if (oldWorth - value >= b.majorLoss && !["upgrade", "asset", "hire", "choice"].includes(a.type))
    entry(g, "Major loss · " + dollars(oldWorth - value), "Market and expenses", "Finances");
  if (oldWorth < 0 && value >= 0) entry(g, "Financial recovery", "Back above water", "Finances");
  g.worthHistory[g.worthHistory.length - 1] = value;
  record(g, g.log, g.message, 40);
}
export function step(g: Game, a: Action) {
  if (g.ending) return;
  if (
    g.encounter &&
    a.type !== "choice" &&
    a.type !== "enterScene" &&
    a.type !== "enterTiming" &&
    a.type !== "finishScene" &&
    a.type !== "battle"
  )
    return;
  if (a.type === "ack") {
    g.report = "";
    delete g.outcome;
    return;
  }
  if (g.report) return;
  if (a.type === "continue") {
    g.legendary = false;
    return;
  }
  if (g.legendary && a.type !== "retire" && !g.encounter) return;
  if (restricted(g) && a.type !== "advance" && a.type !== "retire") return;
  const oldWorth = worth(g),
    oldPower = strength(g),
    oldDay = g.day;
  const fail = (message: string) => {
    g.message = message;
  };
  const i = "id" in a ? a.id : 0,
    q = "qty" in a ? a.qty : 1;
  if (!Number.isSafeInteger(i) || i < 0 || !Number.isSafeInteger(q) || q <= 0 || q > 1e9)
    return fail("Enter a positive whole quantity");

  const n = g.npcs[i];
  switch (a.type) {
    case "buy":
    case "sell": {
      const buy = a.type === "buy";
      if (a.city !== undefined && a.city !== g.city) return fail("Remote markets are view-only");
      if (!goods[i]) return fail("Unknown item");
      const total = q * (buy ? g.prices[i] : sellPrice(g, i));
      if (buy && q > maxBuy(g, i)) return fail("Check cash, stock and capacity");
      if (!buy && g.inventory[i] < q) return fail("Insufficient holdings");

      if (buy && (!g.inventory[i] || g.basis[i] > 0))
        g.basis[i] = (g.basis[i] * g.inventory[i] + total) / (g.inventory[i] + q);
      const profit = !buy && g.basis[i] > 0 ? total - g.basis[i] * q : 0;
      g.cash += buy ? -total : total;
      g.inventory[i] += buy ? q : -q;
      if (!g.inventory[i]) g.basis[i] = 0;
      activity(g, (buy ? "Bought " : "Sold ") + q + " " + goods[i], buy ? -total : total);
      g.stock[i] += buy ? -q : q;
      g.turnover += total;

      if (profit > 0) once(g, "First profitable trade", goods[i] + " · " + dollars(profit), "Finances");
      const heat = tradeHeat(g, q);
      if (g.heat !== heat) g.heatNote = "Trading · " + g.heat + " → " + heat;
      g.heat = heat;
      if (!g.traded) {
        g.traded = true;
        g.xp += b.tradeXP;
      }
      g.volume += q;
      if (!g.unlocked.includes(i)) g.unlocked.push(i);
      g.message = (buy ? "Bought " : "Sold ") + q + " × " + goods[i] + " · " + dollars(total);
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
        else {
          g.debt -= q;
        }
      } else if (a.type === "withdraw") {
        if (g.bank < q) return fail("Insufficient funds");
        g.bank -= q;
        g.cash += q;
      } else {
        if (q > availableCredit(g)) return fail("Loan ceiling exceeded");
        g.borrowedDay ??= g.day;
        g.debt += q;
        g.cash += q;
      }
      g.message = a.type + " · " + dollars(q);
      activity(g, a.type, ["deposit", "repay"].includes(a.type) ? -q : q);
      record(g, g.transactions, g.message);
      break;
    case "asset":
    case "divest":
    case "improve": {
      const asset = assets[i];
      if (!asset || asset.rank > g.rank) return fail("Rank locked");
      const { qty, level, purchase, upgrade, resale } = holding(g, i);
      const sell = a.type === "divest",
        improve = a.type === "improve";
      if ((sell || improve) && !qty) return fail("No holdings");
      if (!sell && !improve && qty && i < 5) return fail("Already owned");
      if (improve && (i < 5 || level >= 3)) return fail("Unavailable");
      if (sell && i === 0 && used(g) > g.capacity - b.vehicleCapacity)
        return fail("Free capacity before selling");
      const amount = sell ? resale : improve ? -upgrade : -purchase;
      if (g.cash + amount < 0) return fail("Insufficient funds");
      g.cash += amount;
      if (improve) g.upgrades[i]++;
      else g.assets[i] += sell ? -1 : 1;
      if (!g.assets[i]) g.upgrades[i] = 0;
      capacity(g);
      g.message = (sell ? "Sold " : improve ? "Improved " : "Acquired ") + asset.name;
      activity(g, g.message, amount);
      entry(g, g.message, dollars(amount), "Finances", "assets");
      record(g, g.transactions, g.message + " · " + dollars(amount));
      break;
    }
    case "travel": {
      if (!cities[i] || i === g.city || cities[i].rank > g.rank)
        return fail("Choose an available destination");
      const { cost, days } = travel(g, i);
      if (cost > g.cash) return fail("Insufficient funds");
      g.cash -= cost;
      activity(g, "Fare to " + cities[i].name, -cost);
      record(g, g.transactions, "Fare · " + dollars(cost));
      g.journey = { id: i, remaining: days, cost };
      tick(g, a.type);
      break;
    }
    case "hire":
    case "dismiss": {
      const hire = a.type === "hire";
      if (!n || n.cause || n.hired === hire || (n.rank > g.rank && hire)) return fail("Unavailable");
      if (hire && (g.cash < n.wage * 3 || team(g).length >= b.staff[g.rank]))
        return fail("Check funds and personnel limit");
      if (!hire && used(g) > g.capacity - b.crewCapacity) return fail("Free capacity before dismissal");
      n.hired = hire;
      capacity(g);
      if (hire) {
        g.cash -= n.wage * 3;
        g.stats.hires++;
      }
      g.message = (hire ? "Hired " : "Dismissed ") + n.name;
      record(g, n.history, g.message);
      activity(g, g.message, hire ? -n.wage * 3 : 0);
      entry(
        g,
        g.message,
        hire ? "Joining cost " + dollars(n.wage * 3) : "",
        "Organization",
        hire && g.stats.hires === 1 ? "p" + n.portrait : "",
      );
      break;
    }
    case "upgrade": {
      const next = g.equipment + 1;
      if (!equipment[next] || b.gearRank[next] > g.rank || b.gearCost[next] > g.cash)
        return fail("Unavailable");
      g.cash -= b.gearCost[next];
      g.equipment = next;
      g.message = (next === 8 ? "Maximum equipment · " : "Upgrade · ") + equipment[next];
      activity(g, g.message, -b.gearCost[next]);
      entry(g, g.message, dollars(b.gearCost[next]), "Organization", "gear");
      break;
    }
    case "battle":
      if (!takeTurn(g, a)) return;
      break;
    case "enterTiming":
    case "enterScene": {
      const e = g.encounter;
      if (!e || e.scene || e.timed || e.meter) return;
      if (a.type === "enterTiming") e.timed = true;
      else e.scene = setup(g);
      return;
    }
    case "finishScene":
      if (!settleScene(g, a)) return;
      break;
    case "choice":
      if (!g.encounter || g.encounter.scene || g.encounter.timed || g.encounter.meter) return;
      if (!resolve(g, i)) return;
      break;
    case "hospital":
    case "rest":
    case "work":
    case "advance":
      if (a.type === "work" && g.cash + g.bank >= b.workThreshold)
        return fail("Available below $800 in liquid funds");
      if (a.type === "hospital" && preview(g, a.type).cost > g.cash) return fail("Insufficient funds");
      tick(g, a.type);
      break;
    case "retire":
      if (!canRetire(g)) return;
      g.ending = "Retired in luxury";
      g.legendary = false;
      g.message = g.ending;
      entry(g, g.ending, "A quiet life on the coast", "Milestones", "villa");
      break;
    default:
      return fail("Invalid action");
  }
  settle(g, oldWorth, oldPower, a, oldDay);
}
export function act(g: Game, a: Action): Game {
  // Entries are append-only. Share historical snapshots across React updates.
  const copy = structuredClone({ ...g, history: [], timeline: [], earlier: [] }) as Game;
  copy.history = g.history.slice();
  copy.timeline = g.timeline.slice();
  copy.earlier = g.earlier;
  step(copy, a);
  return copy;
}
