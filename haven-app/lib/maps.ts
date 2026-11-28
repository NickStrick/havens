// Map templates. Each one is a whole world: its own walled town (a TownSpec, built by
// lib/town.ts: size, wall outline, gates, where every district stands) and the landscape
// around it: the shape of the land, lakes and rivers, mountains, groves, islets, and the
// roads out of each gate.
//
// Generation is deterministic (seeded noise), so a template looks the same on every load.
// Only tiles that exist in Claude Design are used. Each shore hex gets the coast tile for
// exactly the edges that touch land when the kit has it; otherwise the closest tile it has
// (sand on the edges facing the camera first), and the other edges show the land's cliff.
import { HEX, hexDisk, hexToPixel, ring } from "./hex";
import { terrainTile } from "./sprites";
import { BLOCKED, EDGE_LIST, key, parse, spokesFrom, step, type Edge, type Terrain } from "./terrain";
import { buildTown, type TownPlan, type TownSpec } from "./town";

/** Where a tile sits and what the noise says about it, for a template's painter. */
export type PaintCtx = {
  q: number; r: number; x: number; y: number;  // x east, y south, in hex units
  e: number; m: number; rnd: number; rnd2: number; // elevation, moisture (0..1), two dice per tile
  n: (salt: number, scale: number) => number;  // more noise, 0..1
};
type Biome = { mountain: number; wet: number; rare: number; rares: Terrain[] };

export type MapTemplate = {
  id: string; name: string; blurb: string; seed: number;
  townName: string;   // what kind of town this is, for the map screen
  town: TownSpec;
  radius: number;   // land stays inside this many rings
  roadLen: number;  // hexes each road runs out of its gate
  shape: (x: number, y: number, n: (salt: number, scale: number) => number) => number; // > 0 is land
  paint?: (c: PaintCtx) => Terrain | null; // a template's own rules; null falls back to the biome
  biome: Biome;
};

export type MapDef = {
  id: string; name: string; blurb: string; townName: string;
  plan: TownPlan;                                   // the walled town on this map
  tiles: { q: number; r: number; t: Terrain }[];   // every drawn tile, back rows first
  roads: Map<string, Set<Edge>>;
  bounds: { x: number; y: number; w: number; h: number }; // map units
  town: { x: number; y: number; w: number; h: number };   // the walled town, for the opening view
  stats: { land: number; lakes: number; mountains: number; islets: number };
};

// ---- noise -------------------------------------------------------------------

function hash(ix: number, iy: number, seed: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function valueNoise(x: number, y: number, seed: number) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(ix, iy, seed), b = hash(ix + 1, iy, seed), c = hash(ix, iy + 1, seed), d = hash(ix + 1, iy + 1, seed);
  return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
}
/** Three octaves of value noise, 0..1. */
function fbm(x: number, y: number, seed: number) {
  return (valueNoise(x, y, seed) * 4 + valueNoise(x * 2, y * 2, seed + 7) * 2 + valueNoise(x * 4, y * 4, seed + 13)) / 7;
}
const toXY = (q: number, r: number) => ({ x: q + r / 2, y: (r * Math.sqrt(3)) / 2 });

// ---- templates -----------------------------------------------------------------

const P = (q: [number, number], r: [number, number], s: [number, number]) => ({ q, r, s });

// Shape building blocks, in hex units (x east, y south). Positive is land; values are
// roughly "hexes inside the coast", so noise added on top reads in hexes too.
/** An ellipse of land centered at (cx, cy). */
const blob = (x: number, y: number, cx: number, cy: number, rx: number, ry = rx) =>
  (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * Math.min(rx, ry);
/** Land along a chain of round islands or a curved spit: [cx, cy, radius] each. */
const chain = (x: number, y: number, pts: [number, number, number][]) => Math.max(...pts.map(([cx, cy, r]) => blob(x, y, cx, cy, r)));
/** Land `a` with water `b` carved out of it. */
const cut = (a: number, b: number) => Math.min(a, -b);

export const TEMPLATES: MapTemplate[] = [
  {
    id: "heartland", name: "Desert Heartland", seed: 11, radius: 20, roadLen: 5,
    townName: "A wide walled city with a north quarter",
    town: {
      seed: 3, shape: [P([-9, 8], [-4, 5], [-9, 8]), P([-3, 6], [-7, -3], [-3, 6])], square: [1, -1],
      districts: { scholar: [0, 0], foreman: [1, -5], coach: [4, -4], herald: [4, 0], ledger: [-4, 0], runner: [-5, 3], aide: [-1, 3], scout: [6, 3] },
      gates: [[2, -7], [-2, 5], [8, -2], [-9, 3]],
    },
    blurb: "A desert continent cut by a northern gulf. A long peninsula reaches south-west, an island arc trails off the south-east coast, and a lone isle sits to the west.",
    shape: (x, y, n) => Math.max(
      cut(blob(x, y, 1, 0, 15, 11.5), blob(x, y, 6, -14.5, 6.5, 4.5)),           // continent, gulf in the north
      chain(x, y, [[-9, 9, 3.2], [-12.5, 11.5, 2.8], [-16, 13.5, 2.4], [-19, 15, 1.8]]), // the south-west peninsula
      chain(x, y, [[18, 9, 1.8], [20.5, 5, 1.6], [21, 0.5, 1.9], [16.5, 13, 1.4]]),  // island arc
      blob(x, y, -22, -3, 3.4, 2.6),                                             // the western isle
    ) + (n(1, 3.5) - 0.5) * 4.5,
    paint: ({ x, y, e }) => (y < -6.5 && x < 2 && e > 0.45 ? (e > 0.55 ? "mountain" : "dunemountain") : null),
    biome: { mountain: 0.66, wet: 0.62, rare: 0.14, rares: ["ruins", "giantcrystal", "crystal", "mesa", "ruins"] },
  },
  {
    id: "crescent", name: "Crescent Bay", seed: 23, radius: 20, roadLen: 5,
    townName: "A harbour town with a western quarter",
    town: {
      seed: 5, shape: [P([-7, 6], [-6, 6], [-5, 6]), P([-11, -4], [-1, 5], [3, 9])], square: [0, 1],
      districts: { scholar: [0, 0], foreman: [-2, -3], coach: [2, -4], herald: [3, -1], ledger: [-8, 3], runner: [-4, 3], aide: [1, 3], scout: [4, 1] },
      gates: [[1, -6], [-2, 6], [6, -3], [-11, 4]],
    },
    blurb: "Land curls around a deep bay. Barrier islands guard its mouth, a rocky hook curls off the north coast, and palm groves line the inner shore.",
    shape: (x, y, n) => Math.max(
      cut(blob(x, y, -1, -0.5, 13, 12.5), blob(x, y, 10, 6.5, 7.5)),            // the crescent around the bay
      chain(x, y, [[17.5, 10.5, 1.6], [15, 14, 1.8], [11, 16, 1.5], [7, 16.5, 1.2]]), // barrier islands
      chain(x, y, [[-6, -12.5, 2.6], [-10, -14, 2.2], [-13.5, -12.5, 1.8]]),       // the northern hook
    ) + (n(1, 3.5) - 0.5) * 5,
    paint: ({ x, y, m, rnd }) => (Math.hypot(x - 9.5, y - 6) < 10 && m > 0.42 ? (rnd < 0.7 ? "palm" : "acacia") : null),
    biome: { mountain: 0.68, wet: 0.6, rare: 0.13, rares: ["ruins", "mesa", "crystal", "rocky"] },
  },
  {
    id: "pass", name: "Mountain Pass", seed: 37, radius: 30, roadLen: 6,
    townName: "A long, narrow valley fort",
    town: {
      seed: 7, shape: [P([-12, 11], [-3, 3], [-11, 12])], square: [0, -1],
      districts: { scholar: [0, 0], foreman: [-4, -1], coach: [4, -1], herald: [7, 0], ledger: [-7, 1], runner: [-3, 2], aide: [2, 2], scout: [10, 1] },
      gates: [[0, -3], [11, -2], [-12, 1], [-1, 3]],
    },
    blurb: "A mountain-walled isthmus joins two lands. The fort holds the valley floor, the western land is green and the eastern land is high desert.",
    shape: (x, y, n) => Math.max(
      blob(x, y, 0, 0, 17, 8.5),                                // the isthmus valley
      blob(x, y, -22.5, 2.5, 6.5, 8.5), blob(x, y, 22.5, -3, 6, 9),  // the two lands
      chain(x, y, [[-12, 11, 1.6], [12, -11, 1.5], [-28, -7, 1.8]]),
    ) + (n(1, 4) - 0.5) * 4.5,
    paint: ({ x, y, e, m, n, rnd }) => {
      if (x < -17 && m > 0.45) return rnd < 0.5 ? "palm" : "acacia";   // the green west
      if (Math.abs(x) > 16) return null;
      const band = Math.abs(y + (n(7, 6) - 0.5) * 3);
      if (band > 6.2) return e > 0.42 || rnd < 0.5 ? "mountain" : "dunemountain";
      if (band > 5.4) return rnd < 0.5 ? "dunemountain" : "rocky";
      return null;
    },
    biome: { mountain: 0.9, wet: 0.62, rare: 0.15, rares: ["ruins", "mesa", "rocky", "giantcrystal"] },
  },
  {
    id: "delta", name: "River Delta", seed: 52, radius: 20, roadLen: 5,
    townName: "A compact river town with an eastern quarter",
    town: {
      seed: 11, shape: [P([-7, 3], [-5, 5], [-6, 6]), P([1, 7], [-3, 3], [-6, 0]), P([-11, -5], [-4, 2], [4, 12])], square: [-1, 1],
      districts: { scholar: [-1, -1], foreman: [-4, -1], coach: [1, -4], herald: [4, -1], ledger: [-5, 2], runner: [-2, 3], aide: [2, 2], scout: [5, 1] },
      gates: [[1, -5], [-3, 5], [7, -2], [-7, 3]],
    },
    blurb: "A coastal town on the western shore. A winding river crosses the land and breaks into delta islands at the eastern sea; a long island lies across the northern strait.",
    shape: (x, y, n) => Math.max(
      cut(blob(x, y, 7, 0, 13.5, 10.5), blob(x, y, 21, -0.5, 4.5, 4)),             // the land, its estuary carved out
      chain(x, y, [[19.5, -2.5, 1.3], [21.5, 0.5, 1.2], [18.5, 1.5, 1.1], [23.5, -2, 1]]), // delta islands
      blob(x, y, 3, -16, 10, 3.2),                                                 // the northern island
      chain(x, y, [[-9, 9, 1.4], [-11, 6.5, 1.2]]),
    ) + (n(1, 4) - 0.5) * 4.5,
    paint: ({ x, y, e, rnd }) => {
      const river = -1 + 3.2 * Math.sin((x - 5) / 3.2);
      const off = Math.abs(y - river);
      if (x > 6 && off < 0.62) return "lagoon";
      if (x > 5 && off < 2.3) return rnd < 0.6 ? "palm" : "acacia";
      if (y > 6 && e > 0.5) return e > 0.6 ? "mountain" : "dunemountain";
      return null;
    },
    biome: { mountain: 0.74, wet: 0.64, rare: 0.13, rares: ["ruins", "mesa", "crystal"] },
  },
  {
    id: "highlands", name: "Crystal Highlands", seed: 68, radius: 20, roadLen: 5,
    townName: "A tall hilltop citadel",
    town: {
      seed: 13, shape: [P([-5, 5], [-7, 6], [-6, 6]), P([-10, -4], [-7, -1], [5, 12])], square: [0, 0],
      districts: { scholar: [0, -2], foreman: [-1, -4], coach: [2, -5], herald: [3, -2], ledger: [-3, 0], runner: [-3, 3], aide: [1, 2], scout: [3, 3] },
      gates: [[2, -7], [-1, 6], [5, -3], [-5, 1]],
    },
    blurb: "A crystal archipelago. The citadel holds the main island; three outer islands and a chain of islets ring it across narrow sounds.",
    shape: (x, y, n) => Math.max(
      blob(x, y, 0, 0, 10, 10) + (n(1, 2.6) - 0.5) * 6,           // the main island, rugged coast
      blob(x, y, -16, 6, 5, 3.5), blob(x, y, 15, -9, 5.5, 4), blob(x, y, 16, 8, 3.8, 3), // outer islands
      chain(x, y, [[-9, -14, 1.5], [-4.5, -15.5, 1.3], [0, -16.5, 1.6], [5, -15.5, 1.2], [-20, -2, 1.3]]),
    ) + (n(4, 3) - 0.5) * 2.5,
    paint: ({ e, rnd }) => (e > 0.58 && rnd < 0.3 ? "giantcrystal" : null),
    biome: { mountain: 0.7, wet: 0.72, rare: 0.22, rares: ["giantcrystal", "crystal", "crystal", "mesa", "ruins", "rocky"] },
  },
];
export const DEFAULT_MAP = TEMPLATES[0].id;

// ---- generation ------------------------------------------------------------------

/** Coast tile name for a run of neighboring land edges, in the kit's order (E, NE, NW, W, SW, SE). */
function runName(edges: Edge[]): Terrain | null {
  if (!edges.length || edges.length === 6) return null;
  const has = new Set(edges);
  const start = EDGE_LIST.findIndex((e, i) => has.has(e) && !has.has(EDGE_LIST[(i + 5) % 6]));
  if (start < 0) return null;
  const run: Edge[] = [];
  for (let i = 0; i < 6 && has.has(EDGE_LIST[(start + i) % 6]); i++) run.push(EDGE_LIST[(start + i) % 6]);
  return run.length === edges.length ? `coast-${run.map((e) => e.toLowerCase()).join("-")}` : null;
}
// Sand matters most where land lies south of the water (its top face meets the sea);
// to the north the land's plinth shows, which reads as a cliff.
const SAND_WEIGHT: Record<Edge, number> = { SE: 3, SW: 3, E: 2, W: 2, NE: 1, NW: 1 };
const inKit = (t: Terrain) => !!terrainTile(t, false);
/** The coast tile for these land edges, or the best one the kit has. */
function coastTile(edges: Edge[]): Terrain {
  const exact = runName(edges);
  if (exact && inKit(exact)) return exact;
  let best: Terrain = "ocean", score = 0;
  for (let i = 0; i < 6; i++)
    for (let len = 1; len <= 5; len++) {
      const run = Array.from({ length: len }, (_, j) => EDGE_LIST[(i + j) % 6]);
      if (!run.every((e) => edges.includes(e))) break;
      const name = runName(run)!, w = run.reduce((a, e) => a + SAND_WEIGHT[e], 0);
      if (w > score && inKit(name)) { best = name; score = w; }
    }
  return best;
}

function defaultBiome({ e, m, rnd, rnd2 }: PaintCtx, b: Biome): Terrain {
  if (e > b.mountain + 0.07) return "mountain";
  if (e > b.mountain) return "dunemountain";
  if (m > b.wet + 0.14 && rnd < 0.35) return "oasis";
  if (m > b.wet) return rnd < 0.55 ? "palm" : "acacia";
  if (rnd < b.rare) return b.rares[Math.floor(rnd2 * b.rares.length)];
  if (e > b.mountain - 0.12) return "rocky";
  if (m > b.wet - 0.1 && rnd2 < 0.45) return rnd < 0.5 ? "acacia" : "palm"; // scattered trees at the grove edges
  return rnd2 < 0.2 ? "mesa" : rnd2 < 0.36 ? "rocky" : rnd2 < 0.42 ? "crystal" : "dunes";
}

const cache = new Map<string, MapDef>();

export function buildMap(id: string): MapDef {
  const T = TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
  const hit = cache.get(T.id);
  if (hit) return hit;
  const plan = buildTown(T.town);
  // the town and two hexes around it are always land
  const ring1 = new Set<string>(), nearTown = new Set(plan.region);
  for (let d = 0; d < 2; d++)
    for (const k of [...nearTown]) for (const e of EDGE_LIST) {
      const n = step(k, e);
      if (!nearTown.has(n)) { nearTown.add(n); if (d === 0) ring1.add(n); }
    }
  const R = T.radius + 4; // room to spare: the shape, not the generation area, sets the coast
  const disk = hexDisk(R);
  const inDisk = (k: string) => { const [q, r] = parse(k); return ring(q, r) <= R; };
  const noise = (x: number, y: number) => (salt: number, scale: number) => fbm(x / scale + 50, y / scale + 50, T.seed * 101 + salt);

  // 1. land and water from the template's shape; the town and two rings around it are always land
  const solid = new Set<string>();
  for (const { q, r } of disk) {
    const rg = ring(q, r), { x, y } = toXY(q, r);
    if (nearTown.has(key(q, r)) || (rg < R - 1 && T.shape(x, y, noise(x, y)) > 0)) solid.add(key(q, r));
  }

  // 2. ocean = water connected to the edge of the map; enclosed water becomes lakes.
  //    A one-hex notch (water with land on five or six sides) is filled in.
  let ocean = new Set<string>();
  for (let pass = 0; pass < 80; pass++) {
    ocean = new Set();
    const queue = disk.filter(({ q, r }) => ring(q, r) === R).map(({ q, r }) => key(q, r)).filter((k) => !solid.has(k));
    queue.forEach((k) => ocean.add(k));
    while (queue.length) {
      const k = queue.pop()!;
      for (const e of EDGE_LIST) {
        const n = step(k, e);
        if (inDisk(n) && !solid.has(n) && !ocean.has(n)) { ocean.add(n); queue.push(n); }
      }
    }
    let changed = false;
    for (const k of ocean) {
      const edges = EDGE_LIST.filter((e) => { const n = step(k, e); return inDisk(n) && !ocean.has(n); });
      if (edges.length >= 5) { solid.add(k); changed = true; }
    }
    if (!changed) break;
  }

  // 3. paint every land hex
  const terrain = new Map<string, Terrain>();
  let lakes = 0, mountains = 0;
  for (const k of disk.map(({ q, r }) => key(q, r))) {
    if (ocean.has(k)) continue;
    const [q, r] = parse(k);
    if (plan.region.has(k)) { terrain.set(k, plan.tiles.get(k)!); continue; }
    if (!solid.has(k)) { // an enclosed lake
      const deep = EDGE_LIST.every((e) => { const n = step(k, e); return !solid.has(n) && !ocean.has(n); });
      const alone = EDGE_LIST.every((e) => solid.has(step(k, e)));
      terrain.set(k, alone ? "oasis" : deep ? "deep" : "lagoon");
      lakes++;
      continue;
    }
    const { x, y } = toXY(q, r), n = noise(x, y);
    const ctx: PaintCtx = { q, r, x, y, e: n(2, 5), m: n(3, 3.5), rnd: hash(q, r, T.seed), rnd2: hash(r, q, T.seed + 1), n };
    let t = T.paint?.(ctx) ?? defaultBiome(ctx, T.biome);
    if (ring1.has(k) && BLOCKED.has(t)) t = "rocky"; // nothing impassable hugs the wall
    if (t === "mountain" || t === "dunemountain") mountains++;
    terrain.set(k, t);
  }

  // 3b. wilderness landmarks: a few of each on open ground, spread out and away from town
  const LANDMARKS: [Terrain, number][] = [["well", 2], ["den", 2], ["caravan", 1], ["windarch", 2]];
  const open = [...terrain.entries()].filter(([k, t]) => (t === "dunes" || t === "rocky" || t === "mesa") && !nearTown.has(k)
    && ![...plan.region].some((r) => { const [q1, r1] = parse(k), [q2, r2] = parse(r); return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2)) < 3; }))
    .map(([k]) => k).sort((x, y) => hash(...parse(x), T.seed + 31) - hash(...parse(y), T.seed + 31));
  const placed: string[] = [];
  const far = (k: string) => placed.every((p) => { const [q1, r1] = parse(k), [q2, r2] = parse(p); return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2)) >= 4; });
  for (const [t, n] of LANDMARKS)
    for (let i = 0; i < n; i++) {
      const k = open.find((x) => !placed.includes(x) && far(x));
      if (k) { terrain.set(k, t); placed.push(k); }
    }

  // 4. roads out of each gate, winding outward over open ground
  const links: [string, string][] = [...plan.links];
  const fromTown = (k: string) => { const [q, r] = parse(k), p = hexToPixel(q, r); return Math.hypot(p.x - plan.center.x, p.y - plan.center.y); };
  for (const g of plan.gates) {
    terrain.set(g.out, "dunes");
    let cur = g.out;
    const i = EDGE_LIST.indexOf(g.edge);
    for (let n = 0; n < T.roadLen; n++) {
      const [q, r] = parse(cur);
      const turn = hash(q, r, T.seed + 9) < 0.5 ? 1 : 5; // lean left or right, mostly straight
      const tries = [EDGE_LIST[i], EDGE_LIST[(i + turn) % 6], EDGE_LIST[(i + 6 - turn) % 6]];
      const next = tries.map((e) => step(cur, e)).find((nk) => {
        const t = terrain.get(nk);
        return t && !BLOCKED.has(t) && !t.startsWith("coast") && !plan.region.has(nk) && fromTown(nk) > fromTown(cur);
      });
      if (!next) break;
      links.push([cur, next]);
      terrain.set(next, "dunes");
      cur = next;
    }
  }

  // 5. the sea: coast tiles on every shore, open ocean two hexes out, the rest is background blue
  const near = new Set<string>();
  for (const k of ocean) {
    const edges = EDGE_LIST.filter((e) => { const n = step(k, e); return inDisk(n) && !ocean.has(n); });
    if (edges.length) { terrain.set(k, coastTile(edges)); near.add(k); }
  }
  for (let d = 0; d < 2; d++)
    for (const k of [...near]) for (const e of EDGE_LIST) {
      const n = step(k, e);
      if (ocean.has(n) && !terrain.has(n)) { terrain.set(n, "ocean"); near.add(n); }
    }

  // islets: land not connected to the mainland
  const main = new Set<string>(), stack = [plan.yards.square];
  while (stack.length) {
    const k = stack.pop()!;
    if (main.has(k)) continue;
    main.add(k);
    for (const e of EDGE_LIST) { const n = step(k, e); if (solid.has(n) && !main.has(n)) stack.push(n); }
  }
  const seen = new Set(main);
  let islets = 0;
  for (const k of solid) {
    if (seen.has(k)) continue;
    islets++;
    const s = [k];
    while (s.length) { const c = s.pop()!; if (seen.has(c)) continue; seen.add(c); for (const e of EDGE_LIST) { const n = step(c, e); if (solid.has(n)) s.push(n); } }
  }

  const box = (pts: { q: number; r: number }[], pad: number) => {
    const ps = pts.map(({ q, r }) => hexToPixel(q, r));
    const x0 = Math.min(...ps.map((p) => p.x)) - pad, x1 = Math.max(...ps.map((p) => p.x)) + pad;
    const y0 = Math.min(...ps.map((p) => p.y)) - pad, y1 = Math.max(...ps.map((p) => p.y)) + pad;
    return { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0) };
  };
  // open sea fills the whole frame, so its waves never stop at a visible edge
  const bounds = box([...terrain.keys()].map((k) => { const [q, r] = parse(k); return { q, r }; }), HEX * 1.4);
  for (const { q, r } of disk) {
    const k = key(q, r), p = hexToPixel(q, r);
    if (!terrain.has(k) && p.x > bounds.x - HEX * 2 && p.x < bounds.x + bounds.w + HEX * 2
      && p.y > bounds.y - HEX * 2 && p.y < bounds.y + bounds.h + HEX * 2) terrain.set(k, "ocean");
  }
  const tiles = [...terrain.entries()].map(([k, t]) => { const [q, r] = parse(k); return { q, r, t }; })
    .sort((a, b) => a.r - b.r || a.q - b.q);
  const def: MapDef = {
    id: T.id, name: T.name, blurb: T.blurb, townName: T.townName, plan, tiles,
    roads: spokesFrom(links, (k) => plan.districtAt.has(k)),
    bounds,
    town: box([...plan.region].map((k) => { const [q, r] = parse(k); return { q, r }; }), HEX * 0.9),
    stats: { land: solid.size, lakes, mountains, islets },
  };
  cache.set(T.id, def);
  return def;
}
