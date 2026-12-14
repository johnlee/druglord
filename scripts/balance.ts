import {
  balance as b,
  difficulties,
  newGame,
  step,
  worth,
  used,
  team,
  restricted,
  maxHealth,
  options,
  cities,
  sellPrice,
  travel,
  offset,
} from "../src/engine";
const count = Number(process.argv[2] || 200);
const quantiles = (values: number[]) => {
  values.sort((a, b) => a - b);
  return [0.1, 0.5, 0.9].map((q) => values[Math.floor(q * values.length)] ?? "–").join("/");
};
console.log(
  "Seeds per row",
  count,
  "· wealth and empire days p10/p50/p90 · stage totals days, injuries, checks, saves, deaths",
);
for (const difficulty of difficulties)
  for (const policy of ["cautious", "builder", "bold", "solo"]) {
    const empire: number[] = [],
      wealth: number[][] = [[], [], []],
      stages = Array.from({ length: 3 }, () => [0, 0, 0, 0, 0]);
    let top = 0,
      early = 0,
      by50 = 0;
    for (let i = 0; i < count; i++) {
      const g = newGame("career" + i, difficulty);
      while (!g.ending && g.day < 250) {
        const stage = stages[g.day < 50 ? 0 : g.day < 200 ? 1 : 2];
        const { injuries, checks, rescues } = g.stats;
        let destination = -1;
        if (!restricted(g)) {
          for (let id = 0; id < g.inventory.length; id++)
            if (g.inventory[id]) step(g, { type: "sell", id, qty: g.inventory[id] });
          if (g.debt && g.cash > g.debt + 1700) step(g, { type: "repay", qty: g.debt });
          if (policy !== "solo") {
            if (g.cash > b.gearCost[g.equipment + 1] + 1800 && g.rank >= b.gearRank[g.equipment + 1])
              step(g, { type: "upgrade" });
            if (team(g).length < b.staff[g.rank] && g.cash > 2200) {
              const id = g.npcs.findIndex((n) => !n.hired && !n.cause && n.rank <= g.rank);
              if (id >= 0) step(g, { type: "hire", id });
            }
            for (const id of [1, 2, 4])
              if (!g.assets[id] && g.rank >= [0, 1, 2, 3, 4][id] && g.cash > g.values[id] + 4500)
                step(g, { type: "asset", id });
          }
          if (policy === "builder" || policy === "bold") {
            // Compare displayed quotes only. Tomorrow's price remains unknown.
            let best = 0,
              item = -1,
              units = 0;
            const today = g.history.at(-1)!;
            for (let city = 0; city < cities.length; city++) {
              if (city === g.city || cities[city].rank > g.rank) continue;
              const { cost, days } = travel(g, city);
              for (let id = 0; id < g.prices.length; id++) {
                const qty = Math.min(
                  g.stock[id],
                  g.capacity,
                  Math.floor((g.cash - cost) / g.prices[id]),
                );
                const estimate =
                  (qty * (sellPrice(g, id, today[offset(city, id)]) - g.prices[id]) - cost) / days;
                if (qty > 0 && estimate > best) {
                  best = estimate;
                  destination = city;
                  item = id;
                  units = qty;
                }
              }
            }
            if (item >= 0) step(g, { type: "buy", id: item, qty: units });
          }
          if (destination < 0) {
            const id = g.prices.reduce(
              (m, p, k) => (p / b.base[k] < g.prices[m] / b.base[m] ? k : m),
              0,
            );
            const qty = Math.min(g.stock[id], g.capacity - used(g), Math.floor(g.cash / g.prices[id]));
            if (qty > 0) step(g, { type: "buy", id, qty });
          }
        }
        const rest =
          policy !== "solo" &&
          policy !== "bold" &&
          (g.health < maxHealth(g) * 0.6 || g.heat > (policy === "cautious" ? 38 : 80));
        if (destination >= 0 && !rest) step(g, { type: "travel", id: destination });
        else
          step(g, {
            type: restricted(g)
              ? "advance"
              : rest
                ? "rest"
                : !used(g) && g.cash < 500
                  ? "work"
                  : "advance",
          });
        while (g.encounter) {
          if (g.encounter.kind === "collector") {
            step(g, { type: "choice", id: g.cash + g.bank >= g.debt ? 0 : 1 });
            continue;
          }
          const safe = policy === "cautious" || (policy === "builder" && g.health <= options(g).damage);
          step(g, { type: "choice", id: safe ? 0 : 1 });
        }
        if (g.report) step(g, { type: "ack" });
        if (g.legendary) step(g, { type: "continue" });
        stage[0]++;
        stage[1] += g.stats.injuries - injuries;
        stage[2] += g.stats.checks - checks;
        stage[3] += g.stats.rescues - rescues;
        if (g.ending) {
          stage[4]++;
          if (g.day <= 5) early++;
        } else if ([50, 200, 250].includes(g.day)) wealth[[50, 200, 250].indexOf(g.day)].push(worth(g));
      }
      const firstEmpire = g.timeline.find((event) => event.title === "Global Empire");
      if (firstEmpire) {
        empire.push(firstEmpire.day);
        if (firstEmpire.day <= 50) by50++;
      }
      if (g.stats.best === 1) top++;
    }
    console.log(
      difficulty,
      policy,
      wealth.map((a) => a.length).join("/"),
      "empire",
      by50,
      empire.length,
      quantiles(empire),
      "#1",
      top,
      "early",
      early,
      wealth.map(quantiles).join(" "),
      JSON.stringify(stages),
    );
  }
