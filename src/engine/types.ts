export type City = {
  name: string;
  region: string;
  lat: number;
  lon: number;
  international: boolean;
  description: string;
  expense: number;
  livingIndex: number;
  pressure: number;
  rank: number;
};
export type Asset = {
  name: string;
  kind: string;
  sector: import("./benchmarks").Sector;
  price: number;
  upkeep: number;
  income: number;
  rank: number;
};
export type Game = {
  version: 3;
  events: MarketEvent[];
  activity: { day: number; title: string; amount: number }[];
  upgrades: number[];
  id: string;
  legacy: boolean;
  earlier: string[];
  timeline: Entry[];
  milestones: string[];
  equipment: number;
  prison: number;
  recovery: number;
  journey: { id: number; remaining: number; cost: number } | null;
  cooldown: number;
  legendary: boolean;
  report: string;
  outcome?: {
    kind: Encounter["kind"];
    title: string;
    detail: string;
    positive: boolean;
  };
  heatNote: string;
  strengthNote: string;
  basis: number[];
  summary: string;
  stats: {
    peak: number;
    best: number;
    power: number;
    hires: number;
    police: number;
    gang: number;
    daysInside: number;
    rescues: number;
    injuries: number;
    checks: number;
  };

  seed: string;
  rng: number;
  difficulty: string;
  day: number;
  city: number;
  visited: number[];
  cash: number;
  bank: number;
  debt: number;
  interestRemainder?: number;
  collection?: { due: number; stage: number; failedRuns?: number };
  health: number;
  heat: number;
  capacity: number;
  xp: number;
  rank: number;
  inventory: number[];
  prices: number[];
  stock: number[];
  history: number[][];
  worthHistory: number[];
  assets: number[];
  values: number[];
  npcs: NPC[];
  log: string[];
  news: string[];
  crimes: string[];
  unlocked: number[];
  transactions: string[];
  encounter: Encounter | null;
  ending: string | null;
  message: string;
  traded: boolean;
  volume: number;
  turnover: number;
  arrests: number;
};
export type Command = "Strike" | "Recover" | "Crew assist" | "Run";
export type BattleState = {
  lastMove?: Command;
  opponents: number;
  resolve: number;
  stamina: number;
  intent: number;
  last: string;
};
export type Action =
  | { type: "battle"; move: Command; round: number; ally?: string; marks?: number[] }
  | { type: "buy" | "sell"; city?: number; id: number; qty: number }
  | { type: "deposit" | "withdraw" | "borrow" | "repay"; qty: number }
  | { type: "travel" | "hire" | "dismiss" | "improve" | "divest" | "asset" | "choice"; id: number }
  | { type: "advance" | "retire" | "rest" | "hospital" | "work" | "upgrade" | "continue" | "ack" };
export type Entry = {
  day: number;
  city: number;
  rank: number;
  health: number;
  wealth: number;
  power: number;
  title: string;
  detail: string;
  category: "Milestones" | "Organization" | "Encounters" | "Finances";
  art: string;
};
export type MarketEvent = {
  city: number;
  good: number;
  start: number;
  duration: number;
  scale: number;
  curve: number;
  cause: string;
  baseline: number;
};
export type NPC = {
  id: string;
  name: string;
  portrait: number;
  personality: string;
  loyalty: number;
  history: string[];
  hired: boolean;
  rank: number;
  wage: number;
  level: number;
  xp: number;
  health: number;
  strength: number;
  resilience: number;
  detained: number;
  cause: string;
  days: number;
  survived: number;
};
export type Encounter = {
  battle?: BattleState;
  kind: "police" | "gang" | "collector";
  title: string;
  round: number;
  before: number;
  loss: number;
  affected: string[];
  items: number;
  startHeat: number;
  danger: number;
  participants: number[];
};
