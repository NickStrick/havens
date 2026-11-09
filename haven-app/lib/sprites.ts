import manifest from "./asset-manifest.json";

// Poses each bender can be drawn in. Code adds the motion on top.
export type Pose =
  | "stand" | "walk" | "work" | "practice" | "read" | "meditate"
  | "guard" | "talk" | "celebrate" | "slump" | "sleep";

/** Screen direction a bender faces. N is up the screen. */
export type Dir = "s" | "se" | "e" | "ne" | "n" | "nw" | "w" | "sw";
const DIRS: Dir[] = ["s", "se", "e", "ne", "n", "nw", "w", "sw"];

/** Direction of travel for a move of (dx, dy) in screen pixels. */
export function dirOf(dx: number, dy: number): Dir {
  const order: Dir[] = ["e", "ne", "n", "nw", "w", "sw", "s", "se"];
  const i = Math.round(Math.atan2(-dy, dx) / (Math.PI / 4));
  return order[(i + 8) % 8];
}

type File = { src: string; frames: number };
const M = manifest as {
  benders: Record<string, Record<string, File>>;
  districts: Record<string, Record<string, string>>;
  districtsNight?: Record<string, Record<string, string>>;
  terrain: Record<string, { day?: string; night?: string }>;
  overlays: Record<string, { day?: string; night?: string }>;
  emblems: { element: string; src: string }[];
};

/**
 * What to draw for a bender. A separate pose file is one image or a strip (cols = frames, rows = 1).
 * A sheet is the 8 x 7 Claude Design animation sheet, cropped to one row at `col`.
 * `directional` frames already face the right way, so they are never mirrored.
 */
export type Sprite = { src: string; cols: number; rows: number; col: number; row: number; frames: number; directional: boolean };

// Claude Design animation sheet: 8 columns x 11 rows of 256 px frames, feet at bottom center.
//   row 0     standing still in S, SE, E, NE, N, NW, W, SW
//   rows 1-8  8-frame walk cycle, one direction per row: S, SE, E, NE, N, NW, W, SW
//   row 9     8-frame bending practice (ready, settle, wind-up, gather, release, full bend, sustain, recover)
//   row 10    idle breathing (cols 0-3), sleep on a bedroll (cols 4-7)
const SHEET_COLS = 8, SHEET_ROWS = 11;
function sheetCell(pose: "stand" | "walk" | "practice" | "sleep", dir: Dir) {
  const d = DIRS.indexOf(dir);
  if (pose === "walk") return { row: 1 + d, col: 0, frames: 8, directional: true };
  if (pose === "practice") return { row: 9, col: 0, frames: 8, directional: false };
  if (pose === "sleep") return { row: 10, col: 4, frames: 4, directional: false };
  // standing: facing the camera breathes; other directions hold their still frame
  return dir === "s" ? { row: 10, col: 0, frames: 4, directional: true } : { row: 0, col: d, frames: 1, directional: true };
}
// Poses the sheet doesn't have use its nearest animation.
const SHEET_POSE: Record<Pose, "stand" | "walk" | "practice" | "sleep"> = {
  stand: "stand", walk: "walk", practice: "practice", sleep: "sleep", work: "practice",
  read: "stand", meditate: "stand", guard: "stand", talk: "stand", celebrate: "stand", slump: "stand",
};

// Without a sheet, fall back along this chain of single pose files before the placeholder.
const FALLBACK: Partial<Record<Pose, Pose[]>> = {
  read: ["practice", "stand", "work"], meditate: ["stand", "work"], guard: ["stand", "work"],
  talk: ["stand", "work"], practice: ["work", "stand"], celebrate: ["stand", "work"],
  slump: ["stand", "work"], sleep: [], walk: ["stand", "work"], stand: ["work"],
  work: ["practice", "stand"],
};

export function benderSprite(agent: string, pose: Pose, dir: Dir): Sprite | null {
  const set = M.benders[agent];
  if (!set) return null;
  const single = (f: File): Sprite => ({ src: f.src, cols: f.frames, rows: 1, col: 0, row: 0, frames: f.frames, directional: false });
  if (set[pose]) return single(set[pose]); // a dedicated pose file wins (work.svg: the full bending pose)
  if (set.sheet) return { src: set.sheet.src, cols: SHEET_COLS, rows: SHEET_ROWS, ...sheetCell(SHEET_POSE[pose], dir) };
  for (const p of FALLBACK[pose] ?? []) if (set[p]) return single(set[p]);
  return null;
}

export const portrait = (agent: string) => M.benders[agent]?.portrait?.src ?? null;

/** Building tier from finished tasks: 1 (new), 2 (5+), 3 (20+). Falls back to a lower tier image. */
export const tierFor = (done: number) => (done >= 20 ? 3 : done >= 5 ? 2 : 1);
export function districtImage(agent: string, tier: number, night = false): string | null {
  // at night, prefer the night version of the same tier, else the day image
  for (const set of night ? [M.districtsNight?.[agent], M.districts[agent]] : [M.districts[agent]]) {
    if (!set) continue;
    if (set[tier]) return set[tier];
  }
  const set = M.districts[agent];
  if (!set) return null;
  for (let t = tier - 1; t >= 1; t--) if (set[t]) return (night && M.districtsNight?.[agent]?.[t]) || set[t];
  return null;
}

/** Hex tile art for a terrain type, night version at night when there is one. */
export function terrainTile(type: string, night: boolean): string | null {
  const t = M.terrain[type];
  return (night && t?.night) || t?.day || null;
}

/** A hex overlay (gate, road pieces), night version at night when there is one. */
export function overlay(name: string, night: boolean): string | null {
  const o = M.overlays?.[name];
  return (night && o?.night) || o?.day || null;
}

/** Every night image, to fetch in the background so the day/night switch is instant. */
export function nightSources(): string[] {
  return [
    ...Object.values(M.terrain).map((t) => t.night),
    ...Object.values(M.overlays ?? {}).map((o) => o.night),
    ...Object.values(M.districtsNight ?? {}).flatMap((d) => Object.values(d)),
  ].filter((s): s is string => !!s);
}

/** Every bender image (sheets and single poses), to fetch and decode up front: a pose change
 *  then swaps to an image that is already in memory instead of flashing empty. */
export function benderSources(): string[] {
  return Object.values(M.benders).flatMap((set) => Object.values(set).map((f) => f.src));
}
