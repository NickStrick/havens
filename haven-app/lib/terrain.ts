// Tile types and hex-edge helpers shared by the town plans (lib/town.ts) and the map
// templates (lib/maps.ts). Nothing here depends on which map is loaded.

export type Terrain =
  | "dunes" | "rocky" | "crystal" | "palm" | "acacia" | "mesa" | "oasis" | "lagoon" | "deep"
  | "mountain" | "dunemountain" | "ruins" | "giantcrystal" | "ocean" | `coast-${string}`
  | "well" | "den" | "caravan" | "windarch";  // wilderness landmarks

// flat color for a tile: the minimap previews, and any tile whose art is missing
export const fillFor = (t: Terrain) =>
  t === "ocean" || t.startsWith("coast") ? "#3a8ddd"
    : ({ rocky: "#c9a273", crystal: "#d9b8d8", palm: "#7cb14b", acacia: "#93b54f", mesa: "#b9774a", oasis: "#5fb3a0",
         lagoon: "#3f9ec0", deep: "#2f74c9", mountain: "#a8553a", dunemountain: "#d9934e", ruins: "#bfa078",
         giantcrystal: "#8fc9e8", well: "#9a8a6a", den: "#8a6a4a", caravan: "#b0805a", windarch: "#c98a5a" } as Record<string, string>)[t] ?? "#e2c48a";

export const key = (q: number, r: number) => `${q},${r}`;
export const parse = (k: string) => k.split(",").map(Number) as [number, number];

/** Neighbor offsets of a pointy-top axial hex, named by screen direction (as in the road and wall kits). */
export const EDGES = { E: [1, 0], NE: [1, -1], NW: [0, -1], W: [-1, 0], SW: [-1, 1], SE: [0, 1] } as const;
export type Edge = keyof typeof EDGES;
export const EDGE_LIST = Object.keys(EDGES) as Edge[];
export const step = (k: string, e: Edge) => { const [q, r] = parse(k); return key(q + EDGES[e][0], r + EDGES[e][1]); };

/** Tiles nobody walks or builds a road across. */
export const BLOCKED = new Set<Terrain>(["oasis", "lagoon", "deep", "mountain", "dunemountain", "giantcrystal"]);

/** Road spokes per hex from a list of links. `skip` hexes (districts) draw their own ground. */
export function spokesFrom(links: [string, string][], skip: (k: string) => boolean = () => false): Map<string, Set<Edge>> {
  const spokes = new Map<string, Set<Edge>>();
  const add = (from: string, to: string) => {
    if (skip(from)) return;
    const e = EDGE_LIST.find((x) => step(from, x) === to);
    if (!e) return;
    if (!spokes.has(from)) spokes.set(from, new Set());
    spokes.get(from)!.add(e);
  };
  for (const [a, b] of links) { add(a, b); add(b, a); }
  return spokes;
}

/** What a hex is, in words, for the side panel and screen readers. */
export const TERRAIN_NAME: Record<string, string> = {
  dunes: "dunes", rocky: "rocky ground", crystal: "crystal field", palm: "palm grove", acacia: "acacia woodland",
  mesa: "mesa forest", oasis: "the oasis", lagoon: "lagoon", deep: "deep water", mountain: "mountains",
  dunemountain: "dune mountain", ruins: "ruins", giantcrystal: "giant crystal",
  well: "an abandoned well", den: "a creature den", caravan: "a fallen caravan", windarch: "a wind arch",
};
