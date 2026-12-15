// Matched local quotes, deep cash and the same product for both capacities.
// Estimate next-day local resale before expenses and incident losses.
import {
  balance,
  capacity,
  difficulties,
  market,
  maxBuy,
  newGame,
  ranks,
  sellPrice,
  step,
  tradeHeat,
  usualPrice,
  victoryCash,
} from "../src/engine";
const count = Number(process.argv[2] || 250);
const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
const spread = (values: number[]) => {
  values.sort((a, b) => a - b);
  return [0.1, 0.5, 0.9].map((q) => values[Math.floor(q * values.length)]).join("/");
};
console.log("difficulty,rank,median stock,units,heat,profit (50),profit (expanded),slider,street");
for (const difficulty of difficulties) {
  for (const [rank, name] of ranks.entries()) {
    const stocks: number[] = [],
      orders: number[] = [],
      heat: number[] = [],
      base: number[] = [],
      expanded: number[] = [];
    const g = newGame("payout", difficulty);
    g.rank = rank;
    for (let i = 0; i < count; i++) {
      const sample = newGame("size-" + i, difficulty);
      for (let day = 2; day <= 10; day++) {
        sample.day = day;
        market(sample);
      }
      sample.day = 11;
      sample.cash = 1e7;
      sample.repayments = 10;
      sample.rank = rank;
      capacity(sample);
      market(sample);
      stocks.push(...sample.stock);
      const id = sample.prices.reduce(
        (best, price, k) =>
          price / usualPrice(sample.city, k) < sample.prices[best] / usualPrice(sample.city, best)
            ? k
            : best,
        0,
      );
      const units = maxBuy(sample, id);
      const buy = sample.prices[id];
      const preview = tradeHeat(sample, units);
      step(sample, { type: "buy", id, qty: units });
      if (sample.heat !== preview || sample.inventory[id] !== units) throw Error("Order mismatch");
      heat.push(preview);
      orders.push(units);
      step(sample, { type: "advance" });
      const change = sellPrice(sample, id) - buy;
      base.push(change * Math.min(balance.capacity, units));
      expanded.push(change * units);
    }
    console.log(
      [
        difficulty,
        name,
        ...[stocks, orders, heat].map(median),
        spread(base),
        spread(expanded),
        victoryCash(g, "timing"),
        victoryCash(g, "street"),
      ].join(","),
    );
  }
}
