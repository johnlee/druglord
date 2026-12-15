import { live, market, newGame, newsRoute } from "../src/engine";

// Fixed wallets and ranks isolate the calendar from player strategy. Count a
// day once even when multiple destinations share a matching shortage.
const samples = Number(process.argv[2] ?? 500);
for (const [city, rank, cash] of [
  [0, 0, 5000],
  [0, 0, 1000],
  [17, 2, 5000],
  [34, 4, 5000],
]) {
  let opening = 0,
    supply = 0,
    paired = 0,
    reachable = 0,
    total = 0;
  for (let i = 0; i < samples; i++) {
    const g = newGame("routes-" + i);
    g.city = city;
    g.rank = rank;
    g.cash = cash;
    for (g.day = 1; g.day <= 31; g.day++) {
      if (g.day > 1) market(g);
      const news = live(g);
      const local = news.filter((e) => e.city === city && e.scale < 0);
      const remote = news.filter(
        (e) => e.city !== city && newsRoute(g, e.city, e.start + e.duration - g.day).reachable,
      );
      const match = local.some((s) =>
        remote.some(
          (e) =>
            e.good === s.good &&
            e.scale > 0 &&
            newsRoute(g, e.city, e.start + e.duration - g.day).cost + g.prices[e.good] <= cash,
        ),
      );
      if (g.day === 1) {
        if (match) opening++;
        continue;
      }
      if (local.length) supply++;
      if (match) paired++;
      reachable += remote.length + news.filter((e) => e.city === city).length;
      total += news.length;
    }
  }
  const pct = (n: number, d: number) => +((100 * n) / d).toFixed(1);
  console.log({
    city,
    rank,
    cash,
    samples,
    openingPct: city === 0 ? pct(opening, samples) : undefined,
    supplyDays: supply,
    pairedDays: paired,
    pairedPct: pct(paired, supply),
    reachablePct: pct(reachable, total),
  });
}
