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
  victoryCash,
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
  "· wealth and promotion/empire turns p10/p50/p90 · stage totals days, injuries, checks, saves, deaths",
);
for (const difficulty of difficulties.filter(
  (d) => !process.argv[3] || process.argv[3] === "all" || process.argv[3] === d,
))
  for (const policy of ["builder", "expanded", "bold", "cautious", "solo"].filter(
    (p) => !process.argv[4] || p === process.argv[4],
  )) {
    const empire: number[] = [],
      druglord: number[] = [],
      xp: number[] = [],
      wealth: number[][] = [[], [], []],
      stages = Array.from({ length: 3 }, () => [0, 0, 0, 0, 0]);
    const possibleRewards: number[] = [];
    let top = 0,
      early = 0;
    for (let i = 0; i < count; i++) {
      const g = newGame("career" + i, difficulty);
      let reward = 0;
      while (!g.ending && g.day <= 650) {
        const stage = stages[g.day < 50 ? 0 : g.day < 200 ? 1 : 2];
        const { injuries, checks, rescues } = g.stats;
        let destination = -1;
        if (!restricted(g)) {
          for (let id = 0; id < g.inventory.length; id++)
            if (g.inventory[id]) step(g, { type: "sell", id, qty: g.inventory[id] });
          if (g.debt && g.cash > g.debt + 1700) step(g, { type: "repay", qty: g.debt });
          if (policy === "expanded" && g.cash > 10000 && !g.debt && g.repayments < 10)
            step(g, { type: "borrow", qty: 500 });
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
          const cooling = policy === "expanded" && (g.heat > 65 || g.health < maxHealth(g) * 0.6);
          if (!cooling && (policy === "builder" || policy === "expanded" || policy === "bold")) {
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
          if (destination < 0 && !cooling) {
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
          (g.health < maxHealth(g) * 0.6 ||
            g.heat > (policy === "cautious" ? 38 : policy === "expanded" ? 65 : 80));
        if (destination >= 0 && (!rest || policy === "expanded"))
          step(g, { type: "travel", id: destination });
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
          // Measure the payout budget on this schedule without changing the policy.
          reward += victoryCash(g, "street");
          if (g.encounter.kind === "collector") {
            step(g, { type: "choice", id: g.cash + g.bank >= g.debt ? 0 : 1 });
            continue;
          }
          const safe =
            policy === "cautious" ||
            (policy !== "bold" && policy !== "solo" && g.health <= options(g).damage);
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
        } else if ([51, 251, 501].includes(g.day)) wealth[[51, 251, 501].indexOf(g.day)].push(worth(g));
        if (g.day === 501 && !g.ending) {
          xp.push(g.xp);
          possibleRewards.push(reward);
        }
      }
      const promo = g.timeline.find((event) => event.title === "Promoted to Druglord");
      if (promo) druglord.push(promo.day - 1);
      const firstEmpire = g.timeline.find((event) => event.title === "Global Empire");
      if (firstEmpire) {
        empire.push(firstEmpire.day - 1);
      }
      if (g.stats.best === 1) top++;
    }
    console.log(
      difficulty,
      policy,
      wealth.map((a) => a.length).join("/"),
      "xp@500",
      quantiles(xp),
      "druglord",
      druglord.length,
      quantiles(druglord),
      "empire",
      empire.length,
      quantiles(empire),
      "all street wins@500",
      quantiles(possibleRewards),
      "#1",
      top,
      "early",
      early,
      wealth.map(quantiles).join(" "),
      JSON.stringify(stages),
    );
  }
