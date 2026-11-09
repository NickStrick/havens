// The Ellora map: which Claude Design tile sits on each hex, where the walls, gates
// and roads run. Everything here is fixed, so the town looks the same on every render.
//
//   ring 0-2  the town: districts, the oasis square, open ground
//   ring 3    the city wall with four gates; Dune Watch stands in the wall as its tower
//   ring 4    the wilds outside the wall: mountains, ruins, giant crystals, groves
//   ring 5    coast tiles, shore on the edges that touch land
//   ring 6+   open ocean
import { DISTRICTS } from "./districts";
import { ring } from "./hex";

export const LAND = 4;      // last ring of land
export const WALL_RING = 3;
export const SEA = 5;       // tiles drawn out to the coast ring; open sea past it is the background in the ocean tile's blue

export type Terrain =
  | "dunes" | "rocky" | "crystal" | "palm" | "acacia" | "mesa" | "oasis" | "lagoon"
  | "mountain" | "dunemountain" | "ruins" | "giantcrystal" | "ocean" | `coast-${string}`;

// flat color for a tile whose art is missing from public/assets/terrain
export const fillFor = (t: Terrain) =>
  t === "ocean" || t.startsWith("coast") ? "#3a8ddd"
    : ({ rocky: "#c9a273", palm: "#7cb14b", acacia: "#7cb14b", mesa: "#b9774a", oasis: "#6fae7a",
         lagoon: "#3f8ea8", mountain: "#a8553a", dunemountain: "#d9934e", ruins: "#c9a273" } as Record<string, string>)[t] ?? "#e2c48a";

export const key = (q: number, r: number) => `${q},${r}`;
const parse = (k: string) => k.split(",").map(Number) as [number, number];
const districtAt = new Map(Object.entries(DISTRICTS).map(([k, d]) => [key(d.q, d.r), k]));
export const isDistrict = (q: number, r: number) => districtAt.has(key(q, r));
export const districtOn = (q: number, r: number) => districtAt.get(key(q, r)) ?? null;

/** Neighbor offsets of a pointy-top axial hex, named by screen direction (as in the road and wall kits). */
export const EDGES = { E: [1, 0], NE: [1, -1], NW: [0, -1], W: [-1, 0], SW: [-1, 1], SE: [0, 1] } as const;
export type Edge = keyof typeof EDGES;
const EDGE_LIST = Object.keys(EDGES) as Edge[];
const step = (k: string, e: Edge) => { const [q, r] = parse(k); return key(q + EDGES[e][0], r + EDGES[e][1]); };

// ---- walls and gates -------------------------------------------------------

/** Town gates on the wall ring. The board matches the wall's axis through that hex. */
export const GATES: { q: number; r: number; board: "gate-ew" | "gate-nwse" | "gate-nesw"; name: string }[] = [
  { q: 1, r: -3, board: "gate-ew", name: "north gate" },
  { q: -1, r: 3, board: "gate-ew", name: "south gate" },
  { q: 3, r: -2, board: "gate-nwse", name: "east gate" },
  { q: -3, r: 2, board: "gate-nwse", name: "west gate" },
];
const gateAt = new Set(GATES.map((g) => key(g.q, g.r)));
export const isGate = (q: number, r: number) => gateAt.has(key(q, r));

/** Wall spokes per wall hex: toward each neighbor on the wall ring (wall, gate or the Dune Watch tower). */
export const WALLS: Map<string, Edge[]> = (() => {
  const out = new Map<string, Edge[]>();
  for (let q = -WALL_RING; q <= WALL_RING; q++)
    for (let r = -WALL_RING; r <= WALL_RING; r++) {
      const k = key(q, r);
      if (ring(q, r) !== WALL_RING || gateAt.has(k) || districtAt.has(k)) continue;
      out.set(k, EDGE_LIST.filter((e) => { const [nq, nr] = parse(step(k, e)); return ring(nq, nr) === WALL_RING; }));
    }
  return out;
})();

// ---- terrain ---------------------------------------------------------------

// Open ground inside the walls that the benders use (see lib/life.ts).
const TOWN: Record<string, Terrain> = {
  "1,-1": "oasis",   // the town square: idle benders meet by the water
  "2,-1": "rocky",   // Suri's meditation rock
  "-1,-1": "rocky",  // Tovan's stone field
  "-2,1": "dunes",   // Brannoc's forge yard
  "-1,1": "dunes",   // the crossroads
  "0,2": "dunes", "-1,2": "palm", "1,1": "acacia", "1,0": "dunes", "0,-1": "dunes",
  "-1,0": "acacia", "0,1": "dunes", "1,-2": "crystal",
};

const KEEP_CLEAR = new Set(["-1,-1"]); // Tovan's stone field (Suri's rock sits by the east road)

// The wilds: one hand-placed tile per ring-4 hex, clockwise from the north-west corner,
// so every unique tile shows up once or twice. Road stubs out of the gates override these.
const WILDS: Terrain[] = [
  "mountain", "dunemountain", "ruins", "palm", "giantcrystal",          // north side
  "mesa", "lagoon", "mountain", "acacia",                               // north-east
  "dunemountain", "crystal", "oasis", "ruins",                          // east
  "mountain", "palm", "giantcrystal", "lagoon",                         // south
  "mesa", "dunemountain", "rocky", "acacia",                            // south-west
  "ruins", "mountain", "crystal",                                       // west
];
function ringHexes(n: number): string[] {
  // walk the ring starting at the north-west corner (0, -n) and going clockwise
  const out: string[] = [];
  let k = key(0, -n);
  for (const e of ["E", "SE", "SW", "W", "NW", "NE"] as Edge[])
    for (let i = 0; i < n; i++) { out.push(k); k = step(k, e); }
  return out;
}
const wilds = new Map(ringHexes(LAND).map((k, i) => [k, WILDS[i % WILDS.length]]));

/** Coast tile for a water hex: shore on the edges that touch land. */
function coastFor(k: string): Terrain {
  const shore = EDGE_LIST.filter((e) => { const [q, r] = parse(step(k, e)); return ring(q, r) <= LAND; });
  if (!shore.length) return "ocean";
  if (shore.length === 1) return `coast-${shore[0].toLowerCase()}`;
  // two neighboring edges: the kit names them in clockwise screen order
  const pairs: [Edge, Edge][] = [["E", "NE"], ["NE", "NW"], ["NW", "W"], ["W", "SW"], ["SW", "SE"], ["SE", "E"]];
  const p = pairs.find(([a, b]) => shore.length === 2 && shore.includes(a) && shore.includes(b));
  return p ? `coast-${p[0].toLowerCase()}-${p[1].toLowerCase()}` : "ocean";
}

function baseTerrain(q: number, r: number): Terrain {
  const k = key(q, r), rg = ring(q, r);
  if (rg > LAND) return coastFor(k);
  if (rg === LAND) return wilds.get(k) ?? "dunes";
  if (rg === WALL_RING) return "dunes";      // ground under the wall and gates
  return TOWN[k] ?? "dunes";
}

// ---- roads -----------------------------------------------------------------

const BLOCKED = new Set<Terrain>(["oasis", "lagoon", "mountain", "dunemountain", "giantcrystal"]);

/** Cheapest path over land from `from` to `to`, preferring tiles that already carry a road. */
function route(from: string, to: string, roads: Set<string>): string[] {
  const cost = (k: string) => {
    if (k === to) return 1;
    const [q, r] = parse(k);
    if (ring(q, r) > LAND || districtAt.has(k) || WALLS.has(k) || BLOCKED.has(baseTerrain(q, r))) return Infinity;
    if (gateAt.has(k)) return Infinity;      // only the gate a road is heading for
    if (KEEP_CLEAR.has(k)) return Infinity;  // benders' activity spots stay off the road
    return roads.has(k) ? 0.4 : 1;
  };
  const dist = new Map([[from, 0]]), prev = new Map<string, string>(), open = [from];
  while (open.length) {
    open.sort((a, b) => dist.get(a)! - dist.get(b)!);
    const cur = open.shift()!;
    if (cur === to) break;
    for (const e of EDGE_LIST) {
      const n = step(cur, e), d = dist.get(cur)! + cost(n);
      if (d < (dist.get(n) ?? Infinity)) { dist.set(n, d); prev.set(n, cur); open.push(n); }
    }
  }
  const path = [to];
  while (path[0] !== from && prev.has(path[0])) path.unshift(prev.get(path[0])!);
  return path[0] === from ? path : [];
}

/** Road outside each gate: one hex straight out, so the road visibly leaves town. */
const STUBS = new Map(GATES.map((g) => {
  const k = key(g.q, g.r);
  const out = EDGE_LIST.map((e) => step(k, e)).find((n) => { const [q, r] = parse(n); return ring(q, r) === LAND; })!;
  return [k, out];
}));
const stubHexes = new Set(STUBS.values());

/** Road spokes per hex: Tide Library to every district and gate, then out through each gate. */
export const ROADS: Map<string, Set<Edge>> = (() => {
  const hub = key(DISTRICTS.scholar.q, DISTRICTS.scholar.r);
  const targets = [
    ...Object.entries(DISTRICTS).filter(([k]) => k !== "scholar").map(([, d]) => key(d.q, d.r)),
    ...GATES.map((g) => key(g.q, g.r)),
  ];
  const onRoad = new Set<string>(), links: [string, string][] = [];
  for (const t of targets) {
    const path = route(hub, t, onRoad);
    path.forEach((k, i) => { onRoad.add(k); if (i) links.push([path[i - 1], k]); });
  }
  for (const [gate, out] of STUBS) links.push([gate, out]);
  const spokes = new Map<string, Set<Edge>>();
  const add = (from: string, to: string) => {
    if (districtAt.has(from)) return; // districts draw their own plaza
    const e = EDGE_LIST.find((x) => step(from, x) === to)!;
    if (!spokes.has(from)) spokes.set(from, new Set());
    spokes.get(from)!.add(e);
  };
  for (const [a, b] of links) { add(a, b); add(b, a); }
  return spokes;
})();

/** The tile drawn on a hex. Road hexes become plain dunes so trees and rocks don't sit on the road. */
export function terrainAt(q: number, r: number): Terrain {
  const k = key(q, r);
  return stubHexes.has(k) || ROADS.has(k) ? "dunes" : baseTerrain(q, r);
}

/** What a hex is, in words, for the side panel and screen readers. */
export const TERRAIN_NAME: Record<string, string> = {
  dunes: "dunes", rocky: "rocky ground", crystal: "crystal field", palm: "palm grove", acacia: "acacia woodland",
  mesa: "mesa forest", oasis: "the oasis", lagoon: "lagoon", mountain: "mountains", dunemountain: "dune mountain",
  ruins: "ruins", giantcrystal: "giant crystal",
};
