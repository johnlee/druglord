import { passage } from "./benchmarks";
import { balance, cities } from "./data";
import type { Game } from "./types";

const routes = cities.map((a) => cities.map((c) => passage(a, c)));
export function travel(g: Game, id: number) {
  return routes[g.city][id];
}

// Use the arrival date for both the itinerary preview and the actual roll.
export function recentArrivals(g: Game, day: number) {
  return (g.recentArrivals ?? []).filter((d) => day - d < balance.incident.travelWindow);
}

// A story expiring on the arrival morning is already over.
export function newsRoute(g: Game, id: number, left: number) {
  const { days, cost } = travel(g, id);
  const local = id === g.city;
  const locked = cities[id].rank > g.rank;
  const reachable = local || (!locked && cost <= g.cash && days < left);
  return { days, cost, local, locked, reachable };
}
