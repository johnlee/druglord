import {
  newGame,
  newGameDifficulties,
  live,
  newsRoute,
  market,
  step,
  worth,
  sellPrice,
  offset,
  travel,
  restricted,
  options,
} from "../src/engine";
const count = Number(process.argv[2] ?? 501);
for (const difficulty of newGameDifficulties) {
  const match = [0, 0, 0, 0],
    onward = [0, 0, 0, 0],
    gains = [[], []] as number[][];
  let rises = 0,
    falls = 0,
    rising = 0,
    falling = 0,
    peak = 0;
  for (let i = 0; i < count; i++) {
    const seed = "opportunity-" + i;
    // Alternate cities on a fixed calendar to separate eligible checks and new stories.
    const sample = newGame(seed, difficulty);
    for (sample.day = 2; sample.day <= 31; sample.day++) {
      const origin = sample.city;
      sample.city = 5 - origin;
      sample.citySince = sample.day;
      let check: number[] | undefined;
      market(sample, false, origin, (kind, pass, created) => {
        const row = kind === "match" ? match : onward;
        check = row;
        row[0]++;
        row[1] += Number(pass);
        row[2] += Number(created);
      });
      const stories = live(sample);
      if (
        check &&
        stories.some(
          (s) =>
            s.city === sample.city &&
            s.scale < 0 &&
            stories.some((e) => {
              const route = newsRoute(sample, e.city, e.start + e.duration - sample.day);
              return (
                e.good === s.good &&
                e.scale > 0 &&
                !route.local &&
                route.reachable &&
                route.cost + sample.prices[s.good] <= sample.cash
              );
            }),
        )
      )
        check[3]++;
      for (const t of sample.trends) {
        if (t.age !== t.length) continue;
        const start = sample.day - t.length + 1;
        if (
          sample.events.some((e) => offset(e.city, e.good) === t.index && e.start + e.duration > start)
        )
          continue;
        const series = sample.history.slice(-t.length).map((d) => d[t.index]);
        const change = series.slice(-5).reduce((a, p, k) => a + p - series[k], 0);
        if (t.up) {
          rises++;
          rising += Number(change > 0);
        } else {
          falls++;
          falling += Number(change < 0);
        }
      }
    }
    const g = newGame(seed, difficulty);
    const initial = worth(g);
    for (let turn = 1; turn <= 30; turn++) {
      if (!g.ending) {
        let target = -1;
        if (!restricted(g)) {
          g.inventory.forEach((qty, id) => {
            if (qty) step(g, { type: "sell", id, qty });
          });
          let best = 0,
            item = -1,
            units = 0;
          for (const e of live(g)) {
            if (
              e.scale <= 0 ||
              e.city === g.city ||
              !newsRoute(g, e.city, e.start + e.duration - g.day).reachable
            )
              continue;
            const id = e.good,
              { days, cost } = travel(g, e.city);
            const qty = Math.min(g.stock[id], g.capacity, Math.floor((g.cash - cost) / g.prices[id]));
            const expected =
              (qty * (sellPrice(g, id, g.history.at(-1)![offset(e.city, id)]) - g.prices[id]) - cost) /
              days;
            if (expected > best) {
              best = expected;
              item = id;
              units = qty;
              target = e.city;
            }
          }
          if (item >= 0) step(g, { type: "buy", id: item, qty: units });
          peak = Math.max(peak, ...g.stock);
        }
        step(g, target >= 0 ? { type: "travel", id: target } : { type: "advance" });
        if (g.encounter)
          step(g, {
            type: "choice",
            id:
              g.encounter.kind === "collector"
                ? Number(g.cash + g.bank < g.debt)
                : Number(g.health > options(g).damage),
          });
        if (g.report) step(g, { type: "ack" });
      }
      if (turn === 10 || turn === 30) gains[Number(turn === 30)].push(worth(g) - initial);
    }
  }
  console.log({
    difficulty,
    match,
    onward,
    rising,
    rises,
    falling,
    falls,
    peak,
    medianMean: gains.map((row) => [
      row.sort((a, b) => a - b)[Math.floor(count / 2)],
      Math.round(row.reduce((a, b) => a + b, 0) / count),
    ]),
  });
}
