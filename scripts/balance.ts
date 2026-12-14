import { difficulties, newGame, step, worth, used, balance } from "../src/engine";
console.log("Mode Difficulty Policy Wins Defeats EarlyExits MedianWorth MaxWorth");
for (const mode of ["Classic", "Empire"]) {
  const count = mode === "Classic" ? 250 : 25;
  for (const difficulty of difficulties) {
    for (const strategy of ["idle", "rotate", "discount", "managed"]) {
      let wins = 0,
        losses = 0,
        deaths = 0;
      const results: number[] = [];
      for (let i = 0; i < count; i++) {
        const managed = strategy === "managed";
        const g = newGame("run" + i, mode, difficulty);
        while (!g.ending) {
          if (g.encounter) {
            step(g, {
              type: "choice",
              id:
                managed && !g.encounter.choices[0].disabled && g.cash > 2500
                  ? 0
                  : g.encounter.choices.length - 1,
            });
            continue;
          }
          if (strategy !== "idle") {
            const j = g.inventory.findIndex((q) => q > 0);
            if (j >= 0) step(g, { type: "sell", id: j, qty: g.inventory[j] });
            if (managed) {
              if (g.points) step(g, { type: "train", id: g.skills[0] < 5 ? 0 : 2 });
              if (g.debt && g.cash > g.debt + 1200) step(g, { type: "repay", qty: g.debt });
              if (g.health < 65 && g.cash >= 100) {
                step(g, { type: "rest" });
                continue;
              }
              for (const id of [1, 2, 3])
                if (!g.assets[id] && g.cash > g.values[id] + 2500) step(g, { type: "asset", id });
            }
            const id =
              strategy === "discount" || managed
                ? g.prices.reduce(
                    (m, p, k) => (p / balance.base[k] < g.prices[m] / balance.base[m] ? k : m),
                    0,
                  )
                : (i + g.day * 11) % 23;
            const qty = Math.min(
              managed && g.rank >= 3 ? 8 : Infinity,
              g.stock[id],
              g.capacity - used(g),
              Math.floor(g.cash / g.prices[id]),
            );
            if (qty) step(g, { type: "buy", id, qty });
          }
          step(g, { type: "advance" });
        }
        results.push(worth(g));
        if (g.ending.startsWith("Victory")) wins++;
        if (g.ending.startsWith("Defeat")) losses++;
        if (g.day < 6) deaths++;
      }
      results.sort((a, b) => a - b);
      console.log(
        mode,
        difficulty,
        strategy,
        wins,
        losses,
        deaths,
        results[Math.floor(count / 2)],
        results[count - 1],
      );
    }
  }
}
