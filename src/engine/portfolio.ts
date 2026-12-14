import type { Game } from "./types";
import { assets } from "./data";
import { dailyStream } from "./markets";
export function holding(g: Game, i: number) {
  const a = assets[i],
    qty = g.assets[i],
    level = g.upgrades[i];
  const value = g.values[i],
    upgrade = Math.round(a.price * 0.3) * qty;
  const exposure = ["Infrastructure", "Real estate"].includes(a.kind)
    ? 0.2
    : ["Entertainment", "Technology"].includes(a.kind)
      ? 0.85
      : 0.45;
  const income = Math.round(a.income * (1 + exposure * (value / a.price - 1)) * (1 + 0.22 * level));
  const net = income - a.upkeep;
  const purchase = value + level * Math.round(a.price * 0.3);
  return { qty, level, value, income, net, upgrade, purchase, resale: Math.floor(0.82 * value) };
}
export function revalue(g: Game) {
  const rand = dailyStream(g, 569);
  const cycle = 0.055 * Math.sin(g.day / 12);
  for (const [i, a] of assets.entries()) {
    const shock = rand() < 0.025 ? (rand() < 0.5 ? -0.24 : 0.28) : 0;
    const rate = (0.91 * g.values[i]) / a.price + 0.09 * (1 + cycle) + rand(0.052) - 0.026 + shock;
    g.values[i] = Math.round(a.price * Math.max(0.6, Math.min(1.6, rate)));
  }
}
