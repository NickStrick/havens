// A town plan: the walled town on one map. Each map template gives its own TownSpec, so
// towns differ in size, wall outline, gates and where each district stands.
//
// The town is the union of one or more hex-aligned shapes (each bounded on q, r and s).
// Its outer ring of hexes is the city wall; four or so wall hexes are gates; Dune Watch
// (the scout) stands in the wall as its tower. Everything else is open ground and roads.
// buildTown() checks the plan and lists any problems (the map tests fail on them).
import { hexToPixel } from "./hex";
import { BLOCKED, EDGE_LIST, key, parse, step, type Edge, type Terrain } from "./terrain";

/** A convex hex-aligned shape: every hex with q, r and s (= -q - r) inside these ranges. */
export type Poly = { q: [number, number]; r: [number, number]; s: [number, number] };
export type TownSpec = {
  shape: Poly[];
  districts: Record<string, [number, number]>; // scout must be a wall hex
  gates: [number, number][];                   // wall hexes on a straight run
  square: [number, number];                    // the oasis town square
  seed: number;
  decor?: number;                              // share of open ground with trees or rocks
  amenities?: Partial<Record<string, [number, number]>>; // fix a town place by hand; the rest are placed by code
};

/** Town places with no bender: placed automatically, in this order, where each fits best.
 *  `near` is how far out from the town center (0 center, 1 the wall); "square" means beside the town square. */
export const AMENITIES: { key: string; near: number | "square" }[] = [
  { key: "market", near: "square" }, { key: "garden", near: 0.4 }, { key: "neighborhood", near: 0.55 },
  { key: "training", near: 0.6 }, { key: "farm", near: 0.92 }, { key: "pen", near: 0.92 },
];
export type Gate = { q: number; r: number; board: "gate-ew" | "gate-nwse" | "gate-nesw"; name: string; out: string; edge: Edge };
export type TownPlan = {
  region: Set<string>;                          // every hex of the town, wall included
  inside: Set<string>;                          // inside the wall
  wall: Map<string, Edge[]>;                    // plain wall hexes, with spokes to their wall neighbors
  gates: Gate[];
  districts: Record<string, { q: number; r: number }>;   // the benders' districts
  amenities: Record<string, { q: number; r: number }>;   // town places (market, farm, ...)
  districtAt: Map<string, string>;                       // every building hex: districts and town places
  tiles: Map<string, Terrain>;                  // ground for every town hex
  links: [string, string][];                    // roads inside the town, plus one hex out of each gate
  yards: Record<string, string>;                // named open hexes the benders use (see lib/life.ts)
  talk: string[];                               // open hexes where two benders can meet
  center: { x: number; y: number };             // pixel center of the town
  problems: string[];
};

export const inPoly = (p: Poly, q: number, r: number) => {
  const s = -q - r;
  return q >= p.q[0] && q <= p.q[1] && r >= p.r[0] && r <= p.r[1] && s >= p.s[0] && s <= p.s[1];
};
const hexDist = (a: string, b: string) => {
  const [q1, r1] = parse(a), [q2, r2] = parse(b);
  return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2));
};
function hash(a: number, b: number, seed: number) {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const COMPASS = ["east", "south-east", "south", "south-west", "west", "north-west", "north", "north-east"];

export function buildTown(spec: TownSpec): TownPlan {
  const problems: string[] = [];
  const region = new Set<string>();
  for (let q = -30; q <= 30; q++)
    for (let r = -30; r <= 30; r++) if (spec.shape.some((p) => inPoly(p, q, r))) region.add(key(q, r));
  const wallSet = new Set([...region].filter((k) => EDGE_LIST.some((e) => !region.has(step(k, e)))));
  const inside = new Set([...region].filter((k) => !wallSet.has(k)));
  const pts = [...region].map((k) => { const [q, r] = parse(k); return hexToPixel(q, r); });
  const center = { x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length };

  // districts
  const districts: Record<string, { q: number; r: number }> = {};
  const districtAt = new Map<string, string>();
  for (const [a, [q, r]] of Object.entries(spec.districts)) {
    const k = key(q, r);
    districts[a] = { q, r };
    districtAt.set(k, a);
    if (a === "scout" ? !wallSet.has(k) : !inside.has(k)) problems.push(`${a} at ${k} is ${a === "scout" ? "not on the wall" : "not inside the wall"}`);
  }
  const ds = Object.entries(spec.districts).filter(([a]) => a !== "scout");
  for (let i = 0; i < ds.length; i++)
    for (let j = i + 1; j < ds.length; j++) {
      const d = hexDist(key(...ds[i][1]), key(...ds[j][1]));
      if (d < 3) problems.push(`${ds[i][0]} and ${ds[j][0]} are only ${d} apart`);
    }

  // the wall must be one clean loop: every wall hex has exactly two wall neighbors
  const wallNeighbors = (k: string) => EDGE_LIST.filter((e) => wallSet.has(step(k, e)));
  for (const k of wallSet) if (wallNeighbors(k).length !== 2) problems.push(`wall hex ${k} has ${wallNeighbors(k).length} wall neighbors`);
  const axis = (k: string) => {
    const n = wallNeighbors(k).join(",");
    return n === "E,W" ? "gate-ew" : n === "NW,SE" ? "gate-nwse" : n === "NE,SW" ? "gate-nesw" : null;
  };
  if (spec.districts.scout && axis(key(...spec.districts.scout)) !== "gate-nesw")
    problems.push("Dune Watch must sit on a wall run going north-east to south-west (its art faces that way)");

  // gates
  const gates: Gate[] = [];
  for (const [q, r] of spec.gates) {
    const k = key(q, r), board = axis(k);
    if (!wallSet.has(k) || !board) { problems.push(`gate ${k} is not on a straight wall run`); continue; }
    const p = hexToPixel(q, r);
    const outs = EDGE_LIST.filter((e) => !region.has(step(k, e)));
    const away = (e: Edge) => { const [nq, nr] = parse(step(k, e)), n = hexToPixel(nq, nr); return Math.hypot(n.x - center.x, n.y - center.y); };
    const edge = outs.sort((a, b) => away(b) - away(a))[0];
    const angle = Math.atan2(p.y - center.y, p.x - center.x);
    const name = `${COMPASS[(Math.round(angle / (Math.PI / 4)) + 8) % 8]} gate`;
    gates.push({ q, r, board, name, out: step(k, edge), edge });
  }
  const gateAt = new Set(gates.map((g) => key(g.q, g.r)));

  // town places: at least one clear hex from every building, off the square and the gate approaches
  const sqKey = key(...spec.square);
  const amenities: Record<string, { q: number; r: number }> = {};
  const insidePts = [...inside].map((k) => { const [q, r] = parse(k), p = hexToPixel(q, r); return Math.hypot(p.x - center.x, p.y - center.y); });
  const rmax = Math.max(...insidePts) || 1;
  for (const { key: a, near } of AMENITIES) {
    const fixed = spec.amenities?.[a];
    let pick: string | null = fixed ? key(...fixed) : null;
    if (!pick) {
      const buildings = [...districtAt.keys()];
      const fits = [...inside].filter((k) => k !== sqKey && !districtAt.has(k)
        && buildings.every((b) => hexDist(k, b) >= 2)
        && hexDist(k, sqKey) >= (near === "square" ? 1 : 2)
        && [...gateAt].every((g) => hexDist(k, g) >= 2)
        && EDGE_LIST.filter((e) => inside.has(step(k, e))).length >= 4); // room for a road in
      const score = (k: string) => {
        const [q, r] = parse(k), p = hexToPixel(q, r), d = Math.hypot(p.x - center.x, p.y - center.y) / rmax;
        const spread = Math.min(3, ...Object.values(amenities).map((m) => hexDist(k, key(m.q, m.r))));
        return (near === "square" ? hexDist(k, sqKey) : Math.abs(d - near) * 6) - spread * 0.4;
      };
      pick = fits.sort((x, y) => score(x) - score(y) || (x < y ? -1 : 1))[0] ?? null;
    }
    if (!pick) { problems.push(`no room for the ${a}`); continue; }
    if (!inside.has(pick) || districtAt.has(pick)) problems.push(`the ${a} at ${pick} is not open ground inside the wall`);
    const [q, r] = parse(pick);
    amenities[a] = { q, r };
    districtAt.set(pick, a);
  }
  const wall = new Map<string, Edge[]>();
  for (const k of wallSet) if (!gateAt.has(k) && !districtAt.has(k)) wall.set(k, wallNeighbors(k));

  // named open ground near each district, for town life
  const sq = key(...spec.square);
  if (!inside.has(sq) || districtAt.has(sq)) problems.push(`the town square ${sq} is not open ground inside the wall`);
  const used = new Set<string>([sq]);
  const open = (k: string) => inside.has(k) && !districtAt.has(k) && !used.has(k);
  const PREF: Edge[] = ["SE", "SW", "E", "W", "NE", "NW"];
  const near = (agent: string) => {
    const d = districts[agent];
    if (!d) return null;
    const h = PREF.map((e) => step(key(d.q, d.r), e)).find(open)
      ?? PREF.flatMap((e) => PREF.map((f) => step(step(key(d.q, d.r), e), f))).find(open) ?? null;
    if (h) used.add(h);
    return h;
  };
  const yards: Record<string, string> = { square: sq };
  for (const [name, agent] of [["rock", "coach"], ["field", "foreman"], ["yard", "ledger"], ["lanes", "runner"], ["juggle", "herald"], ["sanctum", "aide"], ["crossroads", "scholar"]] as const) {
    const h = near(agent);
    if (h) yards[name] = h; else problems.push(`no open ground beside ${agent}`);
  }

  // ground
  const tiles = new Map<string, Terrain>();
  const DECOR: Terrain[] = ["palm", "acacia", "rocky", "palm", "crystal", "acacia", "dunes"];
  for (const k of region) {
    const [q, r] = parse(k);
    let t: Terrain = "dunes";
    if (inside.has(k) && !districtAt.has(k)) t = hash(q, r, spec.seed) < (spec.decor ?? 0.28) ? DECOR[Math.floor(hash(r, q, spec.seed + 3) * DECOR.length)] : "dunes";
    tiles.set(k, t);
  }
  tiles.set(sq, "oasis");
  tiles.set(yards.rock, "rocky");
  if (yards.field) tiles.set(yards.field, "rocky");
  if (yards.yard) tiles.set(yards.yard, "dunes");
  if (yards.lanes) tiles.set(yards.lanes, "palm");
  const keepClear = new Set([yards.field, yards.rock].filter(Boolean));

  // roads: from the Tide Library to every district and gate, inside the wall
  const route = (from: string, to: string, roads: Set<string>) => {
    const cost = (k: string) => {
      if (k === to) return 1;
      if (!inside.has(k) || districtAt.has(k) || keepClear.has(k) || BLOCKED.has(tiles.get(k)!)) return Infinity;
      return roads.has(k) ? 0.4 : 1;
    };
    const dist = new Map([[from, 0]]), prev = new Map<string, string>(), queue = [from];
    while (queue.length) {
      queue.sort((a, b) => dist.get(a)! - dist.get(b)!);
      const cur = queue.shift()!;
      if (cur === to) break;
      for (const e of EDGE_LIST) {
        const n = step(cur, e), d = dist.get(cur)! + cost(n);
        if (d < (dist.get(n) ?? Infinity)) { dist.set(n, d); prev.set(n, cur); queue.push(n); }
      }
    }
    const path = [to];
    while (path[0] !== from && prev.has(path[0])) path.unshift(prev.get(path[0])!);
    return path[0] === from ? path : [];
  };
  const hub = districts.scholar ? key(districts.scholar.q, districts.scholar.r) : sq;
  const onRoad = new Set<string>(), links: [string, string][] = [];
  for (const t of [...Object.entries(districts).filter(([a]) => a !== "scholar").map(([, d]) => key(d.q, d.r)),
    ...Object.values(amenities).map((m) => key(m.q, m.r)), ...gateAt]) {
    const path = route(hub, t, onRoad);
    if (!path.length) problems.push(`no road from the Tide Library to ${t}`);
    path.forEach((k, i) => { onRoad.add(k); if (i) links.push([path[i - 1], k]); });
  }
  for (const g of gates) links.push([key(g.q, g.r), g.out]);
  for (const k of onRoad) if (inside.has(k) && !districtAt.has(k)) tiles.set(k, "dunes");

  // meeting spots: open ground off the road, away from the districts and each other
  const talk: string[] = [sq];
  const byCenter = [...inside].filter((k) => !districtAt.has(k) && !used.has(k) && !onRoad.has(k) && !BLOCKED.has(tiles.get(k)!))
    .sort((a, b) => { const [qa, ra] = parse(a), [qb, rb] = parse(b), pa = hexToPixel(qa, ra), pb = hexToPixel(qb, rb);
      return Math.hypot(pa.x - center.x, pa.y - center.y) - Math.hypot(pb.x - center.x, pb.y - center.y); });
  for (const k of byCenter) {
    if (talk.length >= 6) break;
    if ([...districtAt.keys()].every((d) => hexDist(k, d) >= 2) && talk.every((t) => hexDist(k, t) >= 2)) talk.push(k);
  }

  return { region, inside, wall, gates, districts, amenities, districtAt, tiles, links, yards, talk, center, problems };
}
