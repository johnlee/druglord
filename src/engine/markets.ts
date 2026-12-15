import { balance as b, cities, goods, difficulties } from "./data";
import type { Game, MarketEvent } from "./types";
export const tiers = ["Budget", "Low", "Standard", "Premium", "Luxury"];
export const tier = (i: number) =>
  [120, 200, 340, 550, Infinity].findIndex((limit) => b.base[i] < limit);
export const offset = (city: number, i = 0) => city * goods.length + i;
export const quoteHistory = (g: Game, city: number, i: number) =>
  g.history.map((day) => day[offset(city, i)]).filter(Boolean);
export const live = (g: Game) => g.events.filter((e) => e.start + e.duration > g.day);
export const maxBuy = (g: Game, i: number) =>
  Math.max(
    0,
    Math.min(
      g.stock[i],
      g.capacity - g.inventory.reduce((s, q) => s + q, 0),
      Math.floor(g.cash / g.prices[i]),
    ),
  );
export function activity(g: Game, title: string, amount = 0) {
  g.activity.unshift({ day: g.day, title, amount: amount || 0 });
  if (g.activity.length > 100) g.activity.pop();
}
const shortages = [
  "Power cuts halt the exchange",
  "Collectors drive a buying rush",
  "Flooding shuts the night market",
  "Rival raid shakes confidence",
  "Festival crowds empty shelves",
  "A recall pulls stock",
  "A warehouse closes",
  "Winter storm delays deliveries",
  "An auction sets a record",
  "Street fair draws visitors",
  "A bidding war erupts",
  "Transit strike disrupts supply",
  "Speculation hits a peak",
  "A supplier folds",
  "A convention sells out",
  "Blackout closes the district",
  "A bridge closure splits the city",
  "Heat wave forces shorter market hours",
  "A waterfront fire closes the pier",
  "A rail outage strands deliveries",
  "A surprise holiday draws crowds",
  "Snow closes the mountain pass",
  "Heavy fog grounds cargo flights",
  "Arena crowds buy out local stalls",
  "A citywide outage cancels the auction",
  "A ferry shutdown empties the market",
  "A packaging recall delays restocking",
  "A storm closes the harbor",
];
const surpluses = [
  "A shipment arrives early",
  "An auction clears reserves",
  "A festival falls through",
  "Weekend orders cancelled",
  "A new exchange opens",
  "A buying club disbands",
  "A delayed delivery lands",
  "A clearance sale begins",
  "Crowds leave after the finale",
  "Tourism slows",
  "A rival floods the market",
  "A new vendor cuts prices",
  "A trading bubble bursts",
  "A surplus lot sells cheaply",
  "Buyers pause for a holiday",
  "Two shipments coincide",
  "The harbor reopens ahead of schedule",
  "A seller liquidates its inventory",
  "Rain clears out the weekend market",
  "A hotel strike cancels a convention",
  "A reopening sale draws new sellers",
  "A chain closes its last store",
  "Market stalls waive listing fees",
  "A bulk order falls through",
  "A second auction opens downtown",
  "A backlog clears overnight",
  "Holiday returns pile up",
  "A stadium event is postponed",
];
// World generation never draws from the player's encounter stream.
export function dailyStream(g: Game, salt: number) {
  let x = Math.imul(g.day, 0x9e3779b1) ^ salt;
  for (const c of g.seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  return (n = 1) => {
    x = (x + 0x6d2b79f5) | 0;
    let y = Math.imul(x ^ (x >>> 15), 1 | x);
    y ^= y + Math.imul(y ^ (y >>> 7), 61 | y);
    return (((y ^ (y >>> 14)) >>> 0) / 4294967296) * n;
  };
}
function headlines(g: Game) {
  const rand = dailyStream(g, 343),
    int = (n: number) => Math.floor(rand(n));
  g.events = g.events.filter((e) => e.start + e.duration > g.day - 29);
  const active = live(g);
  const busy = new Set(g.events.filter((e) => e.start + e.duration + 2 > g.day).map((e) => e.city));
  const recent = new Set(
    g.events.filter((e) => g.day - e.start < 6).map((e) => e.cause.split(" · ").at(-1)),
  );
  const available = cities.map((_, id) => id).filter((id) => !busy.has(id));
  const pick = <T>(list: T[]) => list[int(list.length)];
  const opening = g.day === 1;
  const usualLimit = 14;
  const ids = goods.map((_, id) => id);
  const starterEvents = (spike: boolean) =>
    active.filter((e) => cities[e.city].rank === 0 && Math.sign(e.scale) === (spike ? 1 : -1));
  const first = rand() < 0.5;
  const scheduled = opening ? 6 : rand() < 0.16 ? 0 : 1 + int(3);
  const pair = opening || (scheduled >= 2 && rand() < 0.28);
  let pairedGood = -1;

  // Keep a mix even on quiet days. Reserve starter cities for stories that
  // can still be active after a two-day trip, regardless of the player's rank.
  for (let k = 0; available.length; k++) {
    const up = active.filter((e) => e.scale > 0).length;
    const down = active.length - up;
    const canStart = available.some((id) => cities[id].rank === 0);
    const needsStarter = (spike: boolean) =>
      canStart && !starterEvents(spike).some((e) => e.start + e.duration > g.day + 2);
    const needUp = needsStarter(true),
      needDown = needsStarter(false);
    if ((k >= scheduled || active.length >= usualLimit) && up >= 3 && down >= 3 && !needUp && !needDown)
      break;
    const spike = opening
      ? (k % 2 === 0) === first
      : needUp !== needDown
        ? needUp
        : pair && k === 1
          ? active.at(-1)!.scale < 0
          : up === down
            ? rand() < 0.5
            : up < down;
    const starter = canStart && (needsStarter(spike) || starterEvents(spike).length < 2);
    const pool = available.filter((id) => (cities[id].rank === 0) === starter);
    const city = opening && k === 0 ? 0 : pick(pool.length ? pool : available);
    const paired = pair && k < 2;
    const freshGoods = ids.filter((id) => !active.some((e) => e.good === id));
    const good = paired && k === 1 ? pairedGood : pick(freshGoods.length ? freshGoods : ids);
    pairedGood = good;
    const titles = spike ? shortages : surpluses;
    const unused = titles.filter((title) => !recent.has(title));
    const headline = pick(unused.length ? unused : titles);
    recent.add(headline);
    const region = cities[city].region;
    const destinations = [city];
    if (!opening && !paired && !starter && rand() < 0.1) {
      const nearby = pool.filter((id) => id !== city && cities[id].region === region);
      const extra = Math.min(1 + int(3), nearby.length, Math.max(0, usualLimit - active.length - 1));
      for (let i = 0; i < extra; i++) destinations.push(nearby.splice(int(nearby.length), 1)[0]);
    }
    const cause = destinations.length > 1 ? region + " · " + headline : headline;
    const duration = starter || paired ? 5 + int(4) : 3 + int(6);
    // Frequent, modest disruptions leave room for an occasional major spike or glut.
    const intensity = rand() ** 2;
    const scale = spike ? 0.22 + 1.17 * intensity : -0.18 - 0.54 * intensity;
    const curve = pick([1, 1.45, 0.7]);
    for (const id of destinations) {
      available.splice(available.indexOf(id), 1);
      const event = { city: id, good, start: g.day, duration, scale, curve, cause, baseline: 0 };
      g.events.push(event);
      active.push(event);
    }
  }
}
export function effect(e: MarketEvent, day: number) {
  return e.scale * Math.pow(1 - (day - e.start) / e.duration, e.curve);
}
export function market(g: Game, migrating = false) {
  const rand = dailyStream(g, 701);
  const d = difficulties.indexOf(g.difficulty);
  const vol = b.volatility[d];
  const today: number[] = [];
  const previous = g.history.at(-1);
  const cycle = b.base.map((_, i) => 0.035 * Math.sin(g.day / 4 + i));
  if (!migrating) headlines(g);
  for (let c = 0; c < cities.length; c++) {
    const cityNoise = 1 + rand(0.02) - 0.01;
    for (let i = 0; i < goods.length; i++) {
      const index = offset(c, i);
      const center = b.base[i] * (1 + 0.085 * Math.sin(index * 7) + cycle[i]) * cityNoise;
      const noise = rand(2 * vol) - vol;
      today.push(Math.round(center * (1 + noise)));
    }
  }
  const stock = goods.map(() => 14 + Math.floor(rand(22)));
  for (const e of live(g)) {
    const index = offset(e.city, e.good);
    if (e.start === g.day) e.baseline = previous?.[index] || today[index];
    const impact = effect(e, g.day);
    // Even a fading story must still move the quote in the advertised direction.
    const spike = impact > 0;
    const moved = Math.round(today[index] * (1 + impact));
    today[index] = spike
      ? Math.max(moved, e.baseline + 1, today[index] + 1)
      : Math.max(1, Math.min(moved, e.baseline - 1, today[index] - 1));
    if (e.city === g.city) {
      const units = Math.max(1, Math.round(stock[e.good] * Math.abs(impact) * 0.66));
      stock[e.good] = Math.max(2, stock[e.good] + (spike ? -units : units));
    }
  }
  const start = offset(g.city);
  if (migrating) today.splice(start, goods.length, ...g.prices);
  else {
    g.prices = today.slice(start, start + goods.length);
    g.stock = stock;
  }
  g.history.push(today);
  if (g.history.length > 30) g.history.shift();
}
