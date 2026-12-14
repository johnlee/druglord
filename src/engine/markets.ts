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
  const count = g.day === 1 ? 3 : rand() < 0.22 ? 0 : rand() < 0.28 ? 2 : 1;
  for (let k = 0; k < count; k++) {
    const city = g.day === 1 && k === 0 ? 0 : int(cities.length),
      good = int(goods.length);
    const spike = rand() < 0.5;
    const pool = spike ? shortages : surpluses;
    const regional = rand() < 0.09;
    const duration = 3 + int(6),
      scale = spike ? 0.42 + rand(0.97) : -0.32 - rand(0.4),
      curve = [1, 1.45, 0.7][int(3)];
    const headline = pool[int(pool.length)];
    const cause = regional ? cities[city].region + " · " + headline : headline;
    for (let j = 0; j < cities.length; j++) {
      if (regional ? cities[j].region !== cities[city].region : j !== city) continue;
      if (
        g.events.some(
          (e) =>
            (e.city === j && e.start + e.duration + 2 > g.day) ||
            (e.cause === cause && e.start !== g.day && g.day - e.start < 6),
        )
      )
        continue;
      g.events.push({ city: j, good, start: g.day, duration, scale, curve, cause, baseline: 0 });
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
    const fx = 1 + rand(0.02) - 0.01;
    if (c === g.city) g.fx = +(cities[c].rate * fx).toFixed(3);
    for (let i = 0; i < goods.length; i++) {
      const index = offset(c, i);
      const center = b.base[i] * (1 + 0.085 * Math.sin(index * 7) + cycle[i]) * fx;
      const noise = rand(2 * vol) - vol;
      today.push(Math.round(center * (1 + noise)));
    }
  }
  const stock = goods.map(() => 14 + Math.floor(rand(22)));
  for (const e of live(g)) {
    const index = offset(e.city, e.good);
    if (e.start === g.day) e.baseline = previous?.[index] || today[index];
    const impact = effect(e, g.day);
    today[index] = Math.round(today[index] * (1 + impact));
    if (e.city === g.city) stock[e.good] = Math.max(2, Math.round(stock[e.good] * (1 - impact * 0.66)));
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
