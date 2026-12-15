import { balance as b, cities, goods, difficulties } from "./data";
import type { Game, MarketEvent } from "./types";
import { newsRoute, travel } from "./travel";
export const tiers = ["Budget", "Low", "Standard", "Premium", "Luxury"];
export const tier = (i: number) =>
  [120, 200, 340, 550, Infinity].findIndex((limit) => b.base[i] < limit);
export const offset = (city: number, i = 0) => city * goods.length + i;
// Stable game values per abstract unit. Reserve enough room for the widest
// difficulty spread so a rounded resale quote also stays inside the band.
const lowestResaleFactor = 1 - b.spread - Math.max(...b.spreadAdjustment);
const ranges = b.base.map((base) => {
  const low = Math.ceil(base * b.priceFloor);
  return { low, high: Math.floor(base * b.priceCeiling), minBuy: Math.ceil(low / lowestResaleFactor) };
});
export const priceRange = (id: number) => ranges[id];
const reference = cities.flatMap((city, c) =>
  b.base.map((base, i) => {
    const local = (city.livingIndex - 50) * 0.00035;
    const variation = 0.085 * Math.sin(offset(c, i) * 7);
    return Math.round(base * (1 + local + variation));
  }),
);
export const usualPrice = (city: number, id: number) => reference[offset(city, id)];

export const quoteHistory = (g: Game, city: number, i: number) =>
  g.history.map((day) => day[offset(city, i)]).filter(Boolean);
export const live = (g: Game) => g.events.filter((e) => e.start + e.duration > g.day);
export function buyLimits(g: Game, i: number) {
  const limits = {
    cash: Math.floor(g.cash / g.prices[i]),
    space: Math.max(0, g.capacity - g.inventory.reduce((s, q) => s + q, 0)),
    stock: g.stock[i],
  };
  const max = Math.min(limits.cash, limits.space, limits.stock);
  return { ...limits, max };
}
export const maxBuy = (g: Game, i: number) => buyLimits(g, i).max;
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
  "A bridge closure splits the city",
  "Heat wave forces shorter market hours",
  "A waterfront fire closes the pier",
  "A rail outage strands deliveries",
  "A surprise holiday draws crowds",
  "Snow closes the mountain pass",
  "Heavy fog grounds cargo flights",
  "Arena crowds buy out local stalls",
  "A citywide outage cancels the auction",
  "A ferry shutdown empties the market",
  "A packaging recall delays restocking",
  "A storm closes the harbor",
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
  "The harbor reopens ahead of schedule",
  "A seller liquidates its inventory",
  "Rain clears out the weekend market",
  "A hotel strike cancels a convention",
  "A reopening sale draws new sellers",
  "A chain closes its last store",
  "Market stalls waive listing fees",
  "A bulk order falls through",
  "A second auction opens downtown",
  "A backlog clears overnight",
  "Holiday returns pile up",
  "A stadium event is postponed",
];
// World generation never draws from the player's encounter stream.
export function dailyStream(g: Game, salt: number, day = g.day) {
  let x = Math.imul(day, 0x9e3779b1) ^ salt;
  for (const c of g.seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  return (n = 1) => {
    x = (x + 0x6d2b79f5) | 0;
    let y = Math.imul(x ^ (x >>> 15), 1 | x);
    y ^= y + Math.imul(y ^ (y >>> 7), 61 | y);
    return (((y ^ (y >>> 14)) >>> 0) / 4294967296) * n;
  };
}
type Draw = ReturnType<typeof dailyStream>;
function titleFor(spike: boolean, recent: Set<string | undefined>, rand: Draw) {
  const titles = spike ? shortages : surpluses;
  const unused = titles.filter((title) => !recent.has(title));
  const pool = unused.length ? unused : titles;
  const headline = pool[Math.floor(rand(pool.length))];
  recent.add(headline);
  return headline;
}
function movement(spike: boolean, rand: Draw) {
  const intensity = rand() ** 2;
  const scale = spike ? 0.22 + 0.88 * intensity : -0.18 - 0.42 * intensity;
  const curve = [1, 1.45, 0.7][Math.floor(rand(3))];
  return { scale, curve };
}

// A long-running headline should not silence every other product in town.
function localNews(g: Game, active: MarketEvent[], recent: Set<string | undefined>) {
  const rules = b.news;
  const stay = g.day - g.citySince;
  if (stay < rules.localInterval || g.journey || g.prison || g.recovery) return;
  const rand = dailyStream(g, 1129);
  if (rand() >= rules.localChance[Math.min(stay, rules.localChance.length - 1)]) return;
  const here = active.filter((e) => e.city === g.city);
  if (here.length >= rules.localLimit || here.some((e) => g.day - e.start < rules.localInterval)) return;
  const cooling = new Set(
    g.events
      .filter((e) => e.city === g.city && e.start + e.duration + b.news.localCooldown > g.day)
      .map((e) => e.good),
  );
  const eligible = goods.map((_, id) => id).filter((id) => !cooling.has(id));
  if (!eligible.length) return;
  const held = eligible.filter((id) => g.inventory[id] > 0);
  const spike = rand() < (held.length ? rules.heldShortageChance : rules.standardShortage);
  // A single bonus draw per story, independent of quantity and number of holdings.
  const pool = rand() < rules.heldPickChance && spike && held.length ? held : eligible;
  const good = pool[Math.floor(rand(pool.length))];
  g.events.push({
    city: g.city,
    good,
    start: g.day,
    duration: 3 + Math.floor(rand(3)),
    cause: titleFor(spike, recent, rand),
    ...movement(spike, rand),
    baseline: 0,
  });
}

// Give a fresh local surplus a matching destination. On arrival there can
// also be a new opportunity in the opposite direction on a different good.
export type NewsCheck = (kind: "match" | "onward", passed: boolean, created: boolean) => void;
function connectMarkets(
  g: Game,
  today: number[],
  recent: Set<string | undefined>,
  origin?: number,
  audit?: NewsCheck,
) {
  if (g.journey || g.prison || g.recovery) return;
  const rand = dailyStream(g, 1913);
  const active = live(g);
  const here = active.filter((e) => e.city === g.city);
  const arriving = origin !== undefined;
  const surplus = here.find((e) => e.scale < 0 && (arriving || e.start === g.day));
  if (!surplus && (!arriving || here.length >= b.news.localLimit)) return;
  const kind = surplus ? "match" : "onward";
  const passed =
    rand() < (surplus ? b.news.matchChance : b.news.onwardChance)[difficulties.indexOf(g.difficulty)];
  if (!passed) return audit?.(kind, false, false);

  // A player arriving with stock may first sell into the local shortage.
  // Count only its minimum resale value. The UI always checks actual cash.
  const budget =
    g.cash +
    (arriving
      ? here.reduce((sum, e) => sum + (e.scale > 0 ? ranges[e.good].low * g.inventory[e.good] : 0), 0)
      : 0);
  if (
    surplus &&
    active.some((e) => {
      if (e.good !== surplus.good || e.scale <= 0 || e.city === g.city) return false;
      const { cost, days } = travel(g, e.city);
      return (
        cities[e.city].rank <= g.rank &&
        days < e.start + e.duration - g.day &&
        cost + today[offset(g.city, e.good)] <= budget
      );
    })
  )
    return audit?.(kind, true, false);
  const cooling = g.events.filter((e) => e.start + e.duration + b.news.localCooldown > g.day);
  const fresh = surplus
    ? [surplus.good]
    : goods.map((_, id) => id).filter((id) => !cooling.some((e) => e.city === g.city && e.good === id));
  const candidates = cities.flatMap((city, id) => {
    if (id === g.city || city.rank > g.rank) return [];
    const { cost, days } = travel(g, id);
    const local = cooling.filter((e) => e.city === id);
    const busy = local.filter((e) => e.start + e.duration > g.day);
    if (busy.length >= b.news.localLimit || local.some((e) => e.start + e.duration === g.day)) return [];
    const pool = fresh.filter(
      (good) => !local.some((e) => e.good === good) && cost + today[offset(g.city, good)] <= budget,
    );
    return pool.length ? [{ id, cost, days, pool, busy: busy.length > 0 }] : [];
  });
  if (!candidates.length) return audit?.(kind, true, false);
  audit?.(kind, true, true);
  // Prefer the return trip when possible. Otherwise sample two fares to
  // favor shorter trips while keeping every eligible city in rotation.
  // Keep the last two unused starter cities for expiring world stories.
  const reserve = candidates.filter((c) => !c.busy && cities[c.id].rank === 0).length <= 2;
  const free = candidates.filter((c) => !c.busy && (!reserve || cities[c.id].rank !== 0));
  const occupied = candidates.filter((c) => c.busy);
  const choices = free.length ? free : occupied.length ? occupied : candidates;
  const pick = () => choices[Math.floor(rand(choices.length))];
  const a = pick(),
    c = pick();
  const target = candidates.find((c) => c.id === origin) ?? (a.cost < c.cost ? a : c);
  const good = target.pool[Math.floor(rand(target.pool.length))];
  const add = (city: number, spike: boolean, duration: number) =>
    g.events.push({
      city,
      good,
      start: g.day,
      duration,
      cause: titleFor(spike, recent, rand),
      ...movement(spike, rand),
      baseline: 0,
    });
  if (!surplus) add(g.city, false, 3 + Math.floor(rand(3)));
  add(target.id, true, Math.min(8, target.days + 4 + Math.floor(rand(3))));
}

function headlines(g: Game, today: number[], origin?: number, audit?: NewsCheck) {
  const rand = dailyStream(g, 343),
    int = (n: number) => Math.floor(rand(n));
  g.events = g.events.filter((e) => e.start + e.duration > g.day - 29);
  const active = live(g);
  const opening = g.day === 1;
  // Check the shortest story we can publish. Give affordable destinations a
  // full quiet day between stories, and keep two days for the wider world.
  const idsByCity = cities.map((_, id) => id);
  const accessible = new Set(
    opening || g.journey || g.prison || g.recovery
      ? []
      : idsByCity.filter((id) => id !== g.city && newsRoute(g, id, 3).reachable),
  );
  const busy = new Set(
    g.events
      .filter(
        (e) =>
          e.start +
            e.duration +
            (accessible.has(e.city) ? b.news.reachableCooldown : b.news.localCooldown) >
          g.day,
      )
      .map((e) => e.city),
  );
  const recent = new Set(
    g.events.filter((e) => g.day - e.start < 6).map((e) => e.cause.split(" · ").at(-1)),
  );
  const available = idsByCity.filter((id) => !busy.has(id));
  const pick = <T>(list: T[]) => list[int(list.length)];
  const routes = dailyStream(g, 562);
  const usualLimit = b.news.limit;
  const ids = goods.map((_, id) => id);
  const starterEvents = (spike: boolean) =>
    active.filter((e) => cities[e.city].rank === 0 && Math.sign(e.scale) === (spike ? 1 : -1));
  const first = rand() < (opening ? 1 - b.news.openingSurplus : 0.5);
  const scheduled = opening ? 6 : rand() < 0.16 ? 0 : 1 + int(3);
  const pair = opening || (scheduled >= 2 && rand() < 0.28);
  let pairedGood = -1;

  // Keep a mix even on quiet days. Reserve starter cities for stories that
  // can still be active after a two-day trip, regardless of the player's rank.
  for (let k = 0; available.length; k++) {
    const up = active.filter((e) => e.scale > 0).length;
    const down = active.length - up;
    const starters = available.filter((id) => cities[id].rank === 0);
    const reserve = starters.length <= 2;
    const needsStarter = (spike: boolean) =>
      starters.length > 0 && !starterEvents(spike).some((e) => e.start + e.duration > g.day + 2);
    const needUp = needsStarter(true),
      needDown = needsStarter(false);
    if ((k >= scheduled || active.length >= usualLimit) && up >= 3 && down >= 3 && !needUp && !needDown)
      break;
    const spike = opening
      ? (k % 2 === 0) === first
      : needUp !== needDown
        ? needUp
        : pair && k === 1
          ? active.at(-1)!.scale < 0
          : up === down
            ? rand() < 0.5
            : up < down;
    const starter = needsStarter(spike) || (!reserve && starterEvents(spike).length < 2);
    const pool = starter ? starters : available.filter((id) => cities[id].rank !== 0);
    let candidates = pool.length ? pool : available;
    if (accessible.size && routes() < b.news.reachableChance) {
      // Reserve starter cities to replace expiring stories of either sign.
      const reachable = (starter || reserve ? candidates : available).filter((id) => accessible.has(id));
      if (reachable.length) candidates = reachable;
      // When only distant markets remain, skip optional filler once both
      // sides of the market and the starter cities have coverage.
      else if (!needUp && !needDown && up >= 3 && down >= 3 && routes() < 0.75) break;
    }
    let city = opening && k === 0 ? 0 : pick(candidates);
    if (opening && k === 1) {
      const other = candidates[Math.floor(routes(candidates.length))];
      if (travel(g, other).cost < travel(g, city).cost) city = other;
    }
    const paired = pair && k < 2;
    const freshGoods = ids.filter((id) => !active.some((e) => e.good === id));
    const good = paired && k === 1 ? pairedGood : pick(freshGoods.length ? freshGoods : ids);
    pairedGood = good;
    const headline = titleFor(spike, recent, rand);
    const region = cities[city].region;
    const destinations = [city];
    if (!opening && !paired && cities[city].rank !== 0 && rand() < 0.1) {
      const nearby = pool.filter((id) => id !== city && cities[id].region === region);
      const extra = Math.min(1 + int(3), nearby.length, Math.max(0, usualLimit - active.length - 1));
      for (let i = 0; i < extra; i++) destinations.push(nearby.splice(int(nearby.length), 1)[0]);
    }
    const cause = destinations.length > 1 ? region + " · " + headline : headline;
    const longer = starter || paired || accessible.has(city);
    const duration = longer ? 5 + int(4) : 3 + int(6);
    const { scale, curve } = movement(spike, rand);
    for (const id of destinations) {
      available.splice(available.indexOf(id), 1);
      const event = { city: id, good, start: g.day, duration, scale, curve, cause, baseline: 0 };
      g.events.push(event);
      active.push(event);
    }
  }
  localNews(g, active, recent);
  if (!opening) connectMarkets(g, today, recent, origin, audit);
}
export function effect(e: MarketEvent, day: number) {
  return e.scale * Math.pow(1 - (day - e.start) / e.duration, e.curve);
}
// Recreate the last three city draws from the calendar. A fresh move replaces
// any residual movement. No history lookup or player randomness is needed.
function citySwings(g: Game) {
  const recent = [0, 1, 2].map((age) => dailyStream(g, 917, g.day - age));
  const decay = [1, 0.8, 0.4];
  return () => {
    let swing = 0;
    for (let age = 0; age < recent.length; age++) {
      // Every stream advances once per city, even if a newer move takes priority.
      const draw = recent[age](2) - 1;
      if (!swing && g.day > age && Math.abs(draw) >= 0.84) {
        const size = 0.06 + ((Math.abs(draw) - 0.84) / 0.16) * 0.06;
        swing = Math.sign(draw) * size * decay[age];
      }
    }
    return swing;
  };
}
// Slots share neither news nor encounter draws. Age counts priced days only.
export function trendWindows(g: Game) {
  const rules = b.trend;
  const events = new Map(live(g).map((e) => [offset(e.city, e.good), e.scale]));
  const blocked = new Set(events.keys());
  g.rested = g.rested.filter((r) => g.day - r.day < rules.cooldown);
  for (const r of g.rested) blocked.add(r.index);
  const counts = cities.map(() => 0);
  const duration = (v: number) => rules.min + Math.floor(v * (rules.max - rules.min + 1));
  g.trends = g.trends.filter((t) => {
    blocked.add(t.index);
    let ended = t.age === t.length;
    const event = events.get(t.index);
    if (!ended && t.paused && event === undefined) {
      const draw = dailyStream(g, 30000 + t.index);
      const roll = draw();
      t.paused = false;
      if (roll >= rules.resume + rules.end) {
        t.up = !t.up;
        t.age = 0;
        t.length = duration(draw());
      } else if (roll >= rules.resume) ended = true;
    }
    if (ended) {
      g.rested.push({ index: t.index, day: g.day });
      return false;
    }
    if (event !== undefined && event > 0 !== t.up) t.paused = true;
    counts[Math.floor(t.index / goods.length)]++;
    return true;
  });
  counts.forEach((count, c) => {
    if (count >= rules.slots) return;
    const pool = goods.map((_, i) => offset(c, i)).filter((i) => !blocked.has(i));
    const pick = dailyStream(g, 40000 + c);
    while (count++ < rules.slots && pool.length) {
      const [index] = pool.splice(Math.floor(pick(pool.length)), 1);
      const draw = dailyStream(g, 50000 + index);
      g.trends.push({ index, age: 0, length: duration(draw()), up: draw() < rules.rise, paused: false });
    }
  });
  const windows = new Map<number, number>();
  for (const t of g.trends) {
    if (t.paused) continue;
    const fraction = t.age++ / (t.length - 1);
    if (dailyStream(g, 60000 + t.index)() < rules.bias)
      windows.set(t.index, (t.up ? fraction : 1 - fraction) * (1 - rules.width));
  }
  return windows;
}
export function market(g: Game, migrating = false, origin?: number, audit?: NewsCheck) {
  const rand = dailyStream(g, 701);
  const d = difficulties.indexOf(g.difficulty);
  const vol = b.volatility[d];
  const today: number[] = [],
    backgrounds: number[] = [],
    draws: number[] = [];
  const swing = citySwings(g);
  const previous = g.history.at(-1);
  // Generate the ordinary quotes for eligibility first, then reprice only
  // biased slots with the same draws before applying each news event once.
  function ordinary(index: number, draw: number) {
    const noise = draw * 2 * vol - vol;
    const move = Math.max(-b.ordinaryLimit, Math.min(b.ordinaryLimit, backgrounds[index] + noise));
    const { minBuy, high } = ranges[index % goods.length];
    return Math.max(minBuy + 1, Math.min(high - 1, Math.round(reference[index] * (1 + move))));
  }
  const cycle = b.base.map((_, i) => 0.035 * Math.sin(g.day / 4 + i));
  for (let c = 0; c < cities.length; c++) {
    const cityNoise = swing() + rand(0.02) - 0.01;
    for (let i = 0; i < goods.length; i++) {
      const index = offset(c, i);
      backgrounds.push(cityNoise + cycle[i]);
      const draw = rand();
      draws.push(draw);
      today.push(ordinary(index, draw));
    }
  }
  if (!migrating) {
    headlines(g, today, origin, audit);
    for (const [index, start] of trendWindows(g)) {
      today[index] = ordinary(index, start + draws[index] * b.trend.width);
    }
  }
  const [low, high] = b.stock[g.rank];
  const stock = goods.map(() => low + Math.floor(rand(high - low + 1)));
  for (const e of live(g)) {
    const index = offset(e.city, e.good);
    if (e.start === g.day) e.baseline = previous?.[index] || today[index];
    const impact = effect(e, g.day);
    // Even a fading story must still move the quote in the advertised direction.
    const spike = impact > 0;
    const moved = Math.round(today[index] * (1 + impact));
    const { minBuy, high } = ranges[e.good];
    today[index] = spike
      ? Math.min(high, Math.max(moved, e.baseline + 1, today[index] + 1))
      : Math.max(minBuy, Math.min(moved, e.baseline - 1, today[index] - 1));
    if (e.city === g.city) {
      const units = Math.max(1, Math.round(stock[e.good] * Math.abs(impact) * 0.66));
      stock[e.good] = Math.max(2, stock[e.good] + (spike ? -units : units));
    }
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
