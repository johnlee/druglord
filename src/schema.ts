import {
  newGame,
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
export function valid(g: Game) {
  if (
    !matches({ ...g, journey: null, ending: null, encounter: null }, pattern) ||
    g.version !== 2 ||
    !g.id ||
    !difficulties.includes(g.difficulty)
  )
    return false;
  if (
    !integer(g.city, 39) ||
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
    g.day < 1 ||
    !integer(g.health, maxHealth(g)) ||
    !integer(g.heat, 100) ||
    (!g.ending && !g.health)
  )
    return false;
  if (g.ending !== null && typeof g.ending !== "string") return false;
  if (
    g.assets.length !== 5 ||
    g.values.length !== 5 ||
    !g.values.every((v) => integer(v) && v > 0) ||
    !g.worthHistory.length ||
    g.worthHistory.length > 365
  )
    return false;
  if (
    ![g.basis, g.inventory, g.stock, g.history, g.prices, g.shocks].every((a) => a.length === 23) ||
    !g.history.every((h) => h.length && h.length <= 60) ||
    !g.prices.every((v) => integer(v) && v > 0) ||
    ![...g.inventory, ...g.stock].every((v) => integer(v))
  )
    return false;
  if (
    g.npcs.length < 12 ||
    !g.npcs.every(
      (n) =>
        integer(n.portrait, 11) &&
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
    g.capacity !==
      b.capacity +
        b.rankCapacity * g.rank +
        b.crewCapacity * team(g).length +
        (g.assets[0] ? b.vehicleCapacity : 0) ||
    used(g) > g.capacity ||
    !integer(g.equipment, 8) ||
    !integer(g.prison, 5) ||
    !integer(g.cooldown, b.cooldown) ||
    !integer(g.recovery, 1)
  )
    return false;
  const e = g.encounter,
    j = g.journey;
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
      round: 1,
      before: 1,
      loss: 0,
      affected: [],
      items: 0,
      startHeat: 0,
      danger: 1,
      participants: [0],
    }) ||
      !e.participants.every((i) => integer(i, g.npcs.length - 1)) ||
      !["police", "gang"].includes(e.kind) ||
      !integer(e.round, b.rounds) ||
      e.round < 1 ||
      j ||
      g.prison ||
      g.recovery ||
      g.ending ||
      g.report)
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
    "fx",
    "shocks",
  ] as const)
    Object.assign(g, { [key]: old[key] });
  g.unlocked = old.version === 0 ? [] : old.unlocked;
  g.earlier = [...old.log, ...old.crimes, ...old.transactions];
  g.legacy = true;
  g.timeline = [];
  g.milestones = [];
  g.message = "Earlier career imported. Pending events closed without penalty.";
  old.npcs.forEach((n: NPC, i) => {
    const { name, portrait, personality, loyalty, history, hired, rank, wage } = n;
    Object.assign(g.npcs[i], { name, portrait, personality, loyalty, history, hired, rank, wage });
  });
  g.stats.peak = Math.max(worth(g), ...g.worthHistory);
  g.stats.power = strength(g);
  g.stats.best = position(g.stats.power);
  g.stats.hires = team(g).length;
  g.legendary = g.day >= b.legendary && !g.ending;
  return g;
}
export function decode(input: unknown): Game {
  if (!input || typeof input !== "object") throw Error("Unknown file");
  const raw = ("game" in input ? input.game : input) as Game | Legacy;
  const game = raw.version === 0 || raw.version === 1 ? migrate(raw) : (raw as Game);
  if (!valid(game)) throw Error("Invalid save");
  return game;
}
