import { bounds } from "./world";

export type Point = { x: number; z: number };
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export function clear(blocks: number[][], x: number, z: number, r = 0.285) {
  return (
    x >= bounds.west &&
    x <= bounds.east &&
    z >= bounds.north &&
    z <= bounds.south &&
    blocks.every(([cx, cz, w, d]) => Math.abs(x - cx) > w * 0.5 + r || Math.abs(z - cz) > d * 0.5 + r)
  );
}

// First intersection along a game-space segment. Height is measured above the road.
export function contact(blocks: number[][], a: Point, b: Point, y = 1.4, endY = 1.4, pad = 0) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const invX = dx ? 1 / dx : 0,
    invZ = dz ? 1 / dz : 0;
  let best = 1;
  for (const [x, z, w, d, h = 30] of blocks) {
    const ox = x - a.x,
      oz = z - a.z,
      rx = w * 0.5 + pad,
      rz = d * 0.5 + pad;
    if (Math.abs(ox) > Math.abs(dx) + rx || Math.abs(oz) > Math.abs(dz) + rz) continue;
    const start = Math.max(
      0,
      dx ? ox * invX - rx * Math.abs(invX) : 0,
      dz ? oz * invZ - rz * Math.abs(invZ) : 0,
    );
    if (start >= best) continue;
    const end = Math.min(
      1,
      dx ? ox * invX + rx * Math.abs(invX) : 1,
      dz ? oz * invZ + rz * Math.abs(invZ) : 1,
    );
    if (end < start) continue;
    const t = y <= h ? start : Math.max(start, endY < y ? (y - h) / (y - endY) : Infinity);
    if (t <= end) best = Math.min(best, t);
  }
  return best;
}

// Build once for the whole district. A cached breadth-first field can guide
// every teammate around a corner without per-frame searches for each actor.
export function streetPlan(blocks: number[][]) {
  const n = 161,
    count = n * n;
  const id = (p: Point) => Math.round((p.x + 20) * 2) + Math.round((p.z + 60) * 2) * n;
  const point = (cell: number) => ({ x: (cell % n) / 2 - 20, z: Math.floor(cell / n) / 2 - 60 });
  const street = new Uint8Array(count);
  for (let i = 0; i < count; i++) {
    const p = point(i);
    street[i] = Number(clear(blocks, p.x, p.z, 0.32));
  }
  const dirs = [1, -1, n, -n];
  const around = [0, ...dirs, n - 1, n + 1, -n - 1, -n + 1, 2, -2, 2 * n, -2 * n];
  function closest(p: Point) {
    const near = id(p);
    let best = -1,
      d = 2;
    for (const off of around) {
      const i = near + off;
      if (!street[i]) continue;
      const gap = distance(point(i), p);
      if (gap < d) {
        best = i;
        d = gap;
      }
    }
    return best;
  }
  const fields = new Map<number, Int16Array>();
  const queue = new Int32Array(count);
  function field(to: number) {
    let result = fields.get(to);
    if (result) return result;
    result = new Int16Array(count).fill(-1);
    queue[0] = to;
    result[to] = 0;
    let tail = 1;
    for (let j = 0; j < tail; j++) {
      const here = queue[j];
      for (const step of dirs) {
        const next = here + step;
        if (!street[next] || result[next] >= 0) continue;
        result[next] = result[here] + 1;
        queue[tail++] = next;
      }
    }
    if (fields.size >= 32) fields.delete(fields.keys().next().value!);
    fields.set(to, result);
    return result;
  }
  const open = (a: Point, b: Point) => contact(blocks, a, b, 0, 0, 0.291) === 1;
  return (a: Point, b: Point) => {
    if (open(a, b)) return b;
    const source = closest(a),
      target = closest(b);
    if (target < 0 || source < 0) return a;
    const costs = field(target);
    let i = source,
      waypoint = point(i);
    for (let k = 0; k < 7 && costs[i] > 0; k++) {
      const step = dirs.find((d) => costs[i + d] === costs[i] - 1);
      if (step === undefined) break;
      i += step;
      const next = point(i);
      if (!open(a, next)) break;
      waypoint = next;
    }
    return waypoint;
  };
}
