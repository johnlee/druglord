import {
  assets,
  balance as b,
  newGame,
  step,
  worth,
  difficulties,
  restricted,
  travel,
  team,
  live,
  effect,
  maxBuy,
  active,
  offset,
} from "../src/engine";
const seeds = Number(process.argv[2] || 500);
const losses = new Map<string, number[]>();
for (const diff of difficulties) {
  const causes = new Set<string>();
  let days = 0,
    move = 0,
    count = 0,
    shortages = 0,
    surpluses = 0,
    mixedDays = 0,
    opportunities = 0,
    survive = 0,
    over = 0,
    peak = 0;
  const results: number[][] = [[], []];
  for (let i = 0; i < seeds; i++) {
    const g = newGame("exchange" + i, diff);
    const investor = i % 2;
    let exceeded = false;
    if (i % 5 === 0) step(g, { type: "borrow", qty: b.loan - g.debt });
    while (!g.ending && g.day < 251) {
      const current = live(g);
      if (current.some((e) => e.scale > 0) && current.some((e) => e.scale < 0)) mixedDays++;
      for (const e of current)
        if (e.start === g.day) {
          if (e.scale > 0) shortages++;
          else surpluses++;
          causes.add(e.cause.split(" · ").at(-1)!);
          if (e.city !== g.city) {
            opportunities++;
            const arrival = g.day + travel(g, e.city).days;
            if (arrival < e.start + e.duration && Math.abs(effect(e, arrival)) >= 0.15) survive++;
          }
        }
      if (!restricted(g)) {
        for (let j = 0; j < 23; j++)
          if (g.inventory[j] && g.prices[j] > b.base[j] * 0.95)
            step(g, { type: "sell", id: j, qty: g.inventory[j] });
        if (g.debt && g.cash > g.debt + 2500 && (i % 5 || g.day > 20))
          step(g, { type: "repay", qty: g.debt });
        if (i % 4 < 2) {
          if (g.cash > b.gearCost[g.equipment + 1] + 2200) step(g, { type: "upgrade" });
          if (team(g).length < b.staff[g.rank] && g.cash > 2000) {
            const id = g.npcs.findIndex((n) => !n.cause && !n.hired && n.rank <= g.rank);
            if (id >= 0) step(g, { type: "hire", id });
          }
        }
        if (investor) {
          const id = assets
            .map((_, j) => j)
            .filter((j) => j >= 5 && g.values[j] < g.cash - 4000)
            .sort((a, b) => g.values[b] - g.values[a])[0];
          if (id !== undefined) step(g, { type: "asset", id });
        }
        const id = g.prices.reduce((a, p, j) => (p / b.base[j] < g.prices[a] / b.base[a] ? j : a), 0);
        const qty = maxBuy(g, id);
        if (qty && g.prices[id] < 0.93 * b.base[id]) step(g, { type: "buy", id, qty });
      }
      step(g, {
        type: restricted(g)
          ? "advance"
          : g.cash < 500
            ? "work"
            : g.heat > 65 || g.health < 60
              ? "rest"
              : "advance",
      });
      if (g.encounter?.kind === "collector")
        step(g, { type: "choice", id: g.cash + g.bank >= g.debt ? 0 : 1 });
      else if (g.encounter) {
        const k = [
          g.encounter.kind,
          g.rank,
          active(g).length > 5 ? "6+" : active(g).length ? "1–5" : "solo",
        ].join("/");
        const totals = losses.get(k) ?? [0, 0];
        totals[0]++;
        step(g, { type: "choice", id: 1 });
        if (g.report.includes("Setback")) totals[1]++;
        losses.set(k, totals);
      }
      if (g.report) step(g, { type: "ack" });
      if (g.legendary) step(g, { type: "continue" });
      if (g.debt > b.loan) exceeded = true;
      days++;
      const k = offset(g.city, g.day % 23);
      if (!g.events.some((e) => offset(e.city, e.good) === k && e.start + e.duration >= g.day - 1)) {
        move += Math.abs(g.history.at(-1)![k] / g.history.at(-2)![k] - 1);
        count++;
      }
      peak = Math.max(peak, g.history.length * 920);
    }
    if (exceeded) over++;
    if (!g.ending) results[investor].push(worth(g));
  }
  console.log(diff, {
    days,
    move: move / count,
    causes: causes.size,
    shortages,
    surpluses,
    mixedDays,
    opportunities,
    survive,
    over,
    peak,
    results: results.map((r) => [r.length, r.sort((x, y) => x - y)[Math.floor(r.length / 2)]]),
  });
}
console.log(Object.fromEntries(losses));
for (let i = 0; i < 8; i++) {
  const g = newGame("compound" + i);
  step(g, { type: "borrow", qty: b.loan - g.debt });
  while (g.day < 2500 && worth(g) < 1e9) {
    if (!restricted(g)) {
      if (g.day < 180) {
        for (let j = 0; j < 23; j++)
          if (g.inventory[j] && g.prices[j] > b.base[j] * 0.95)
            step(g, { type: "sell", id: j, qty: g.inventory[j] });
        const j = g.prices.reduce((a, p, k) => (p / b.base[k] < g.prices[a] / b.base[a] ? k : a), 0);
        const q = maxBuy(g, j);
        if (q && g.prices[j] < 0.93 * b.base[j]) step(g, { type: "buy", id: j, qty: q });
      }
      if (g.debt && g.cash > g.debt + 2500 && g.day > 40) step(g, { type: "repay", qty: g.debt });
      const id = assets
        .map((_, j) => j)
        .filter((j) => j >= 5 && g.values[j] < g.cash - 500)
        .sort((a, b) => g.values[b] - g.values[a])[0];
      if (id !== undefined) step(g, { type: "asset", id });
    }
    step(g, { type: restricted(g) ? "advance" : g.cash < 800 ? "work" : "rest" });
    if (g.encounter)
      step(g, {
        type: "choice",
        id: g.encounter.kind === "collector" && g.cash + g.bank < g.debt ? 1 : 0,
      });
    if (g.report) step(g, { type: "ack" });
    if (g.legendary) step(g, { type: "continue" });
    if (g.ending) break;
  }
  console.log("Compound", i, g.day, worth(g), g.history.length);
}
