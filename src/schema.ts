import {
  newGame,
  totalCapacity,
  unlockLegendary,
  goods,
  commands,
  roundLimit,
  resolveLimit,
  maxRunFailures,
  setup,
  assets,
  cities,
  market,
  offset,
  identity,
  type Game,
  type NPC,
  used,
  team,
  worth,
  maxHealth,
  difficulties,
  balance as b,
  position,
  strength,
} from "./engine";

import { interestDivisor } from "./engine/benchmarks";
const sample = newGame("schema");
function matches(value: unknown, pattern: unknown): boolean {
  if (typeof pattern === "number") return Number.isFinite(value);
  if (Array.isArray(pattern))
    return Array.isArray(value) && value.every((v) => matches(v, pattern[0] ?? ""));
  if (pattern && typeof pattern === "object")
    return (
      !!value &&
      typeof value === "object" &&
      Object.entries(pattern).every(([k, p]) => matches((value as Record<string, unknown>)[k], p))
    );
  if (pattern === null) return value === null;
  return typeof value === typeof pattern;
}
const integer = (x: number, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(x) && x >= 0 && x <= max;
const pattern = {
  ...sample,
  rested: [{ index: 0, day: 0 }],
  trends: [{ index: 0, age: 0, length: 0, up: true, paused: false }],
  activity: [{ day: 0, title: "", amount: 0 }],
  events: [{ city: 0, good: 0, start: 0, duration: 0, scale: 0, curve: 0, baseline: 0, cause: "" }],
  visited: [0],
  unlocked: [0],
  timeline: [
    {
      title: "",
      detail: "",
      day: 1,
      rank: 0,
      city: 0,
      wealth: 0,
      power: 0,
      health: 0,
      art: "",
      category: "",
    },
  ],
};
function sameSetup(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (
    !a ||
    !b ||
    typeof a !== "object" ||
    typeof b !== "object" ||
    Array.isArray(a) !== Array.isArray(b)
  )
    return false;
  return (
    Object.keys(a).length === Object.keys(b).length &&
    Object.entries(b).every(([key, v]) => Object.hasOwn(a, key) && sameSetup(Reflect.get(a, key), v))
  );
}
function validSlots(g: Game) {
  const indices = new Set<number>();
  const counts = cities.map(() => 0);
  for (const t of g.trends) {
    if (indices.has(t.index) || ++counts[Math.floor(t.index / goods.length)] > b.trend.slots)
      return false;
    indices.add(t.index);
  }
  for (const t of g.rested) {
    if (indices.has(t.index) || g.day - t.day >= b.trend.cooldown) return false;
    indices.add(t.index);
  }
  return true;
}
export function valid(g: Game) {
  if (
    !matches({ ...g, journey: null, ending: null, encounter: null }, pattern) ||
    g.version !== 3 ||
    !g.id ||
    !difficulties.includes(g.difficulty)
  )
    return false;
  if (
    !integer(g.city, 39) ||
    !integer(g.citySince, g.day) ||
    g.citySince < 1 ||
    !integer(g.rank, 4) ||
    !integer(g.rng, 2 ** 32 - 1) ||
    !g.rng ||
    !g.visited.includes(g.city) ||
    !g.visited.every((i) => integer(i, 39)) ||
    !g.unlocked.every((i) => integer(i, 22))
  )
    return false;
  if (
    ![g.day, g.xp, g.arrests, g.cash, g.bank, g.debt, g.volume].every((v) => integer(v)) ||
    (g.interestRemainder !== undefined &&
      (!integer(g.interestRemainder, interestDivisor - 1) || (!g.debt && g.interestRemainder > 0))) ||
    g.day < 1 ||
    (g.legacyRetirement && g.day < 250) ||
    (g.legendary && !g.milestones.includes("Legendary")) ||
    (g.milestones.includes("Legendary") && g.day - 1 <= b.legendaryAfter) ||
    !integer(g.health, maxHealth(g)) ||
    !integer(g.heat, 100) ||
    (!g.ending && !g.health)
  )
    return false;
  if (g.ending !== null && typeof g.ending !== "string") return false;
  if (
    g.assets.length !== assets.length ||
    g.upgrades.length !== assets.length ||
    !g.assets.every(
      (q, i) => integer(q, i < 5 ? 1 : 1e9) && integer(g.upgrades[i], i < 5 || !q ? 0 : 3),
    ) ||
    g.values.length !== assets.length ||
    !g.values.every((v) => integer(v) && v > 0) ||
    !g.worthHistory.length ||
    g.worthHistory.length > 365
  )
    return false;
  if (
    ![g.basis, g.inventory, g.stock, g.prices].every((a) => a.length === 23) ||
    !g.history.length ||
    g.history.length > Math.min(g.day, 30) ||
    !g.history.every(
      (h, j) => h.length === 920 && h.every((v) => integer(v) && (v > 0 || j < g.history.length - 1)),
    ) ||
    !g.prices.every((v, i) => v === g.history.at(-1)![offset(g.city, i)]) ||
    !g.basis.every((v) => v >= 0) ||
    g.events.length > 1200 ||
    g.activity.length > 100 ||
    !g.events.every(
      (e) =>
        integer(e.city, 39) &&
        integer(e.good, 22) &&
        integer(e.start, g.day) &&
        e.start >= 1 &&
        integer(e.duration, 8) &&
        e.duration >= 3 &&
        e.baseline > 0 &&
        e.curve > 0 &&
        e.scale > -0.9 &&
        e.scale < 2,
    ) ||
    !g.prices.every((v) => integer(v) && v > 0) ||
    ![...g.inventory, ...g.stock].every((v) => integer(v))
  )
    return false;
  if (
    g.npcs.length < 12 ||
    team(g).length > b.staff[4] ||
    new Set(g.npcs.map((n) => n.id)).size !== g.npcs.length ||
    new Set(g.npcs.filter((n) => !n.cause).map((n) => n.portrait)).size !==
      g.npcs.filter((n) => !n.cause).length ||
    !g.npcs.every(
      (n) =>
        integer(n.portrait, 44) &&
        integer(n.rank, 4) &&
        integer(n.health, 100) &&
        integer(n.loyalty, 100) &&
        integer(n.level, b.maxLevel) &&
        n.level > 0 &&
        integer(n.wage) &&
        integer(n.detained, 2) &&
        (!n.cause || !n.hired),
    )
  )
    return false;
  if (
    !integer(g.repayments, g.day - 1) ||
    g.rested.length > cities.length * b.trend.slots * b.trend.cooldown ||
    !validSlots(g) ||
    (g.borrowedDay !== undefined && (!integer(g.borrowedDay, g.day) || !g.borrowedDay || !g.debt)) ||
    g.visits.length !== cities.length ||
    !g.visits.every((n) => integer(n, g.day)) ||
    g.trends.length > cities.length * b.trend.slots ||
    !g.trends.every(
      (t) =>
        integer(t.index, cities.length * goods.length - 1) &&
        integer(t.length, b.trend.max) &&
        t.length >= b.trend.min &&
        integer(t.age, t.length),
    ) ||
    !g.rested.every(
      (t) => integer(t.index, cities.length * goods.length - 1) && integer(t.day, g.day),
    ) ||
    g.capacity !== totalCapacity(g) ||
    used(g) > g.capacity + (g.rank === 4 && !g.repayments ? 2 : 0) ||
    !integer(g.equipment, 8) ||
    !integer(g.prison, 5) ||
    !integer(g.cooldown, b.cooldown) ||
    !integer(g.recovery, 1)
  )
    return false;
  const schedule = g.collection;
  if (
    schedule !== undefined &&
    (!schedule ||
      !g.debt ||
      !integer(schedule.stage, b.collection.length - 1) ||
      (schedule.failedRuns !== undefined && !integer(schedule.failedRuns, maxRunFailures)) ||
      !integer(schedule.due, g.day + b.collectionGrace) ||
      schedule.due < 1)
  )
    return false;
  const e = g.encounter,
    j = g.journey;
  if (
    g.recentArrivals !== undefined &&
    (!Array.isArray(g.recentArrivals) ||
      g.recentArrivals.length >= b.incident.travelBonus.length ||
      !g.recentArrivals.every(
        (d, i, days) =>
          integer(d, g.day) && d > (days[i - 1] ?? 1) && g.day - d < b.incident.travelWindow,
      ))
  )
    return false;
  if (
    j !== null &&
    (!j || !integer(j.id, 39) || j.remaining !== 1 || !integer(j.cost) || g.prison || g.recovery)
  )
    return false;
  if (
    e !== null &&
    (!matches(e, {
      kind: "",
      title: "",

      before: 1,
      loss: 0,
      affected: [],
      items: 0,
      startHeat: 0,
      danger: 1,
      participants: [0],
    }) ||
      !e.participants.every((i) => integer(i, g.npcs.length - 1)) ||
      !["police", "gang", "collector"].includes(e.kind) ||
      (e.travelRank !== undefined &&
        (e.kind !== "gang" || !integer(e.travelRank, g.rank) || e.danger !== 5 + e.travelRank)) ||
      (e.kind === "collector" && (!schedule || schedule.due > g.day)) ||
      !integer(e.danger) ||
      (e.timed !== undefined && (e.timed !== true || e.scene !== undefined || e.meter !== undefined)) ||
      "battle" in e ||
      "round" in e ||
      (e.meter !== undefined &&
        (!e.meter ||
          e.scene !== undefined ||
          !integer(e.meter.round, roundLimit) ||
          e.meter.round < 2 ||
          !integer(e.meter.opponents, 5) ||
          e.meter.opponents < 1 ||
          !integer(e.meter.resolve, resolveLimit(e.danger, e.meter.opponents, e.travelRank)) ||
          e.meter.resolve < 1 ||
          !integer(e.meter.stamina, 4) ||
          !integer(e.meter.intent, 2) ||
          (e.meter.lastMove !== undefined && !commands.includes(e.meter.lastMove)) ||
          typeof e.meter.last !== "string")) ||
      (e.scene !== undefined &&
        (!e.scene ||
          !(e.scene.progress > 0 && e.scene.progress <= 1) ||
          !Number.isFinite(e.scene.progress) ||
          (e.scene.legacyCount !== undefined &&
            (!integer(e.scene.legacyCount, 5) || !e.scene.legacyCount)) ||
          ![1, 2, 3].includes(e.scene.version) ||
          !sameSetup(e.scene, setup(g, e.scene.progress, e.scene.legacyCount, e.scene.version)))) ||
      j ||
      g.prison ||
      g.recovery ||
      g.ending ||
      g.report)
  )
    return false;
  const o = g.outcome;
  if (
    o !== undefined &&
    (!o ||
      !g.report ||
      !["collector", "gang", "police"].includes(o.kind) ||
      typeof o.positive !== "boolean" ||
      typeof o.title !== "string" ||
      typeof o.detail !== "string" ||
      o.title.length > 50 ||
      o.detail.length > 180)
  )
    return false;
  return g.timeline.every(
    (x) =>
      integer(x.day, g.day) &&
      integer(x.city, 39) &&
      integer(x.rank, 4) &&
      /^(?:[0-9]{1,2}|p[0-9]{1,2}|gear|police|gang|hospital|prison|assets|villa|rose)?$/.test(x.art),
  );
}
type Legacy = Omit<Game, "version"> & { version: number; mode: string; limit: number };
function migrate(old: Legacy) {
  if (
    [30, 90, 365, 0, 90][["Classic", "Extended", "Empire", "Sandbox", "Hardcore"].indexOf(old.mode)] !==
      old.limit ||
    !Number.isSafeInteger(old.limit) ||
    old.npcs.length !== 12 ||
    (old.limit && old.day > old.limit)
  )
    throw Error("Invalid legacy save");
  const g = newGame(
    old.seed,
    old.difficulty,
    "legacy-" +
      old.seed +
      "-" +
      old.difficulty +
      "-" +
      old.mode +
      (old.ending ? "-" + old.day + "-" + old.rng : ""),
  );
  for (const key of [
    "rng",
    "city",
    "day",
    "visited",
    "cash",
    "bank",
    "debt",
    "health",
    "heat",
    "rank",
    "xp",
    "capacity",
    "inventory",
    "prices",
    "stock",
    "history",
    "worthHistory",
    "assets",
    "values",
    "log",
    "news",
    "crimes",
    "transactions",
    "ending",
    "traded",
    "volume",
    "turnover",
    "arrests",
  ] as const)
    Object.assign(g, { [key]: old[key] });
  g.unlocked = old.version === 0 ? [] : old.unlocked;
  g.earlier = [...old.log, ...old.crimes, ...old.transactions];
  g.legacy = true;
  g.citySince = g.day;
  g.timeline = [];
  g.milestones = [];
  g.message = "Earlier career imported. Pending events closed without penalty.";
  old.npcs.forEach((n: NPC, i) => {
    const { name, portrait, personality, loyalty, history, hired, rank, wage } = n;
    Object.assign(g.npcs[i], { name, portrait, personality, loyalty, history, hired, rank, wage });
  });
  upgrade(g);
  g.stats.peak = Math.max(worth(g), ...g.worthHistory);
  g.stats.power = strength(g);
  g.stats.best = position(g.stats.power);
  g.stats.hires = team(g).length;
  return g;
}
function upgrade(g: Game) {
  if (
    ![5, assets.length].includes(g.assets.length) ||
    g.values.length !== g.assets.length ||
    g.history.length !== 23 ||
    !g.history.every((h) => h.length && h.length <= 60)
  )
    throw Error("Invalid legacy snapshot");
  g.version = 3;
  Reflect.deleteProperty(g, "shocks");
  if (typeof g.seed !== "string" || !integer(g.rng, 2 ** 32 - 1) || !g.rng)
    throw Error("Invalid cursor");
  g.assets = assets.map((_, i) => Number(g.assets[i] ?? 0));
  g.values = assets.map((a, i) => g.values[i] ?? a.price);
  g.upgrades = assets.map(() => 0);
  g.activity = [];
  g.events = [];

  g.basis = g.basis.map((v, i) => (g.inventory[i] ? v : 0));
  const series = g.history;
  g.history = [];
  for (let age = Math.min(29, g.day - 1, Math.max(...series.map((h) => h.length)) - 1); age > 0; age--) {
    const row = Array(920).fill(0);
    series.forEach((h, i) => {
      row[offset(g.city, i)] = h.at(-age - 1) ?? 0;
    });
    g.history.push(row);
  }
  market(g, true);
  const cursor = g.rng;
  const assigned: NPC[] = [];
  for (const [i, n] of g.npcs.entries()) {
    n.id = "crew-" + i;
    if (!n.cause && assigned.some((other) => !other.cause && other.portrait === n.portrait)) {
      if (assigned.filter((x) => !x.cause).length >= 45) throw Error("Invalid roster");
      n.portrait = identity(g, i, assigned).portrait;
    }
    assigned.push(n);
  }
  g.rng = cursor;
  return g;
}
export function decode(input: unknown): Game {
  if (!input || typeof input !== "object") throw Error("Unknown file");
  const raw = ("game" in input ? input.game : input) as Game | Legacy;
  let game =
    raw.version === 0 || raw.version === 1
      ? migrate(structuredClone(raw))
      : raw.version === 2
        ? upgrade(structuredClone(raw) as Game)
        : (raw as Game);
  if (game?.encounter && "round" in game.encounter) {
    game = structuredClone(game);
    if (game.collection) Reflect.deleteProperty(game.collection, "failedRuns");
    const e = game.encounter as NonNullable<Game["encounter"]> & {
      round?: number;
      battle?: { opponents: number; resolve: number; intent: number; stamina: number; last: string };
    };
    if (e && "round" in e) {
      const old = e.battle;
      if (
        e.scene ||
        e.meter ||
        !integer(e.round!, roundLimit) ||
        !e.round ||
        (raw.version === 3 && e.round > 1 !== !!old)
      )
        throw Error("Invalid encounter");
      delete e.round;
      delete e.battle;
      if (old) {
        const limit = resolveLimit(e.danger, old.opponents);
        if (
          !integer(old.opponents, 5) ||
          !old.opponents ||
          !integer(old.resolve, limit) ||
          !old.resolve ||
          !integer(old.intent, 2) ||
          !integer(old.stamina, 4) ||
          typeof old.last !== "string"
        )
          throw Error("Invalid encounter");
        e.scene = setup(game, old.resolve / limit, old.opponents);
      }
    }
  }
  // Recover the current stay once for saves made before arrival days were stored.
  if (game?.version === 3 && game.citySince === undefined && Array.isArray(game.activity)) {
    const title = "Arrived in " + cities[game.city]?.name;
    const arrival = game.activity.find((a) => a?.title === title);
    game = { ...game, citySince: arrival?.day ?? (game.visited?.length === 1 ? 1 : game.day) };
  }
  if (
    raw.version < 3 ||
    (game.repayments === undefined &&
      game.trends === undefined &&
      game.visits === undefined &&
      game.rested === undefined &&
      game.borrowedDay === undefined)
  ) {
    game = { ...game, repayments: 0, visits: cities.map(() => 0), trends: [], rested: [] };
    game.capacity = totalCapacity(game);
  }
  if (raw.version < 3 || game.legacyRetirement === undefined) {
    game = structuredClone(game);
    game.legacyRetirement = game.day >= 250;
    game.legendary = false;
    // The former day-250 chapter did not award the new perk.
    const rename = (s: string) => (s === "Legendary" ? "Day 250" : s);
    game.milestones = game.milestones.map(rename);
    for (const event of game.timeline) event.title = rename(event.title);
    if (!valid(game)) throw Error("Invalid save");
    unlockLegendary(game);
  }
  if (!valid(game)) throw Error("Invalid save");
  if ("fx" in raw || "fx" in game) {
    const copy = structuredClone(game);
    if ("fx" in copy) Reflect.deleteProperty(copy, "fx");
    const dollars = (s: string) => s.replaceAll("₡", "$");
    for (const key of ["message", "report", "summary", "heatNote", "strengthNote"] as const)
      copy[key] = dollars(copy[key]);
    for (const key of ["earlier", "log", "transactions", "news", "crimes", "milestones"] as const)
      copy[key] = copy[key].map(dollars);
    for (const event of copy.timeline) {
      event.title = dollars(event.title);
      event.detail = dollars(event.detail);
    }
    for (const item of copy.activity) item.title = dollars(item.title);
    for (const member of copy.npcs) member.history = member.history.map(dollars);
    if (copy.encounter) copy.encounter.affected = copy.encounter.affected.map(dollars);
    return copy;
  }
  return game;
}
