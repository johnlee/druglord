import { cities, goods, newGame, market, live, travel, sellPrice } from "../src/engine";

// Hold rank, cash, location and one product fixed to isolate the news schedule.
// Day one is excluded. Only count freshly published shortages as lucky breaks.
const samples = Number(process.argv[2] ?? 500);
const days = 30;
for (const [city, rank, cash] of [
  [0, 0, 0],
  [0, 0, 500],
  [0, 0, 5000],
  [17, 2, 900],
  [17, 2, 5000],
  [34, 4, 5000],
]) {
  let available = 0,
    remoteUp = 0,
    remoteDown = 0,
    local = 0,
    localStarts = 0,
    firstTen = 0,
    firstSale = 0,
    late = 0,
    mixed = 0,
    world = 0;
  for (let i = 0; i < samples; i++) {
    const g = newGame("news-sample-" + i);
    g.city = city;
    g.visited = city ? [0, city] : [0];
    g.rank = rank;
    g.cash = cash;
    const good = i % goods.length;
    g.inventory[good] = 1;
    const cost = g.history[0][city * goods.length + good];
    let hit = false,
      profitable = false;
    for (g.day = 2; g.day <= days + 1; g.day++) {
      market(g);
      const news = live(g);
      let up = 0,
        down = 0,
        here = 0;
      world += news.length;
      for (const e of news) {
        if (e.city === city) {
          here++;
          if (e.start === g.day) {
            localStarts++;
            if (g.day > 11) late++;
            if (g.day <= 11 && e.scale > 0 && e.good === good) {
              hit = true;
              if (sellPrice(g, good) > cost) profitable = true;
            }
          }
        } else {
          const route = travel(g, e.city);
          if (
            cities[e.city].rank > g.rank ||
            route.cost > g.cash ||
            route.days >= e.start + e.duration - g.day
          )
            continue;
          if (e.scale > 0) remoteUp++;
          else remoteDown++;
        }
        if (e.scale > 0) up++;
        else down++;
      }
      if (here) local++;
      if (up && down) mixed++;
      available += up + down;
    }
    if (hit) firstTen++;
    if (profitable) firstSale++;
  }
  const perDay = (n: number) => +(n / (days * samples)).toFixed(2);
  console.log(
    JSON.stringify({
      city,
      rank,
      cash,
      samples,
      active: perDay(world),
      reachable: perDay(available),
      remoteUp: perDay(remoteUp),
      remoteDown: perDay(remoteDown),
      bothPct: perDay(100 * mixed),
      localPct: perDay(100 * local),
      localStartsPerMonth: perDay(localStarts * days),
      lateStartsPerDay: +(late / (20 * samples)).toFixed(3),
      firstTen,
      firstSale,
    }),
  );
}
