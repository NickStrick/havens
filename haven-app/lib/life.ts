"use client";
import { useEffect, useRef, useState } from "react";
import { DISTRICTS } from "./districts";
import { HEX, hexToPixel, pixelToHex } from "./hex";
import { districtOn } from "./terrain";
import type { TownState } from "./ellora";
import { dirOf, type Dir, type Pose } from "./sprites";

// Town life: where each bender stands and what they're doing.
// Work state always wins (working, done, failed, asleep). When idle, each bender
// follows a small routine that depends on the time of day. Purely visual.

type Pt = { x: number; y: number };
export type Actor = {
  x: number; y: number; pose: Pose; facing: 1 | -1;
  dir: Dir;                  // screen direction for directional sprites (N is up the screen)
  moveMs: number;            // CSS transition time to reach (x, y)
  label: string;             // what they're doing, for the bubble and screen readers
  partner?: string;          // talking with
};

// Offsets below were tuned at hex size 56; U scales them to the current hex size.
const U = HEX / 56;
const px = (q: number, r: number, dx = 0, dy = 0): Pt => {
  const p = hexToPixel(q, r);
  return { x: p.x + dx * U, y: p.y + dy * U };
};
const home = (k: string) => px(DISTRICTS[k].q, DISTRICTS[k].r, 40, 4);

// Activity spots, all inside the city wall (benders don't walk through walls) or at a gate.
// The tiles they stand on are fixed in lib/terrain.ts.
const SPOTS = {
  market: px(1, -1, 0, 8),                  // the oasis square between the districts
  pool: px(1, -1, 20, 14),                  // the oasis edge, for waterbending
  library_steps: px(0, 0, -6, 26),
  temple_rock: px(2, -1, 8, 6),             // beside the east road, below the Wind Temple
  lanes: px(-1, 2, 0, 6),
  north_gate: px(1, -3, 0, 16),             // inside, in front of the gatehouse
  south_gate: px(-1, 3, 0, 18),             // outside, in front of the gatehouse
  dune_tower: px(1, 2, -28, 14),            // on the Dune Watch plaza, in the wall
  hills: px(-1, -1, 0, 6),                  // Tovan's stone field
  forge_yard: px(-2, 1, 8, 2),
  crossroads: px(-1, 1, 0, 4),
};

// Places where two idle benders meet to talk, in order of preference. A pair only
// meets on a tile nobody else is using.
const TALK_SPOTS = [SPOTS.market, SPOTS.crossroads, px(0, 2, 0, 4), px(1, 1, 0, 4)];

// Tile rule: at most 2 benders on an open tile, any number on a district plaza,
// and never two on the same spot.
const PER_TILE = 2;
const MIN_GAP = 30 * U; // map units between two benders sharing a tile
const TALK_GAP = 16 * U;
const tileOf = (p: Pt) => { const h = pixelToHex(p.x, p.y); return `${h.q},${h.r}`; };
const isPlaza = (tile: string) => { const [q, r] = tile.split(",").map(Number); return !!districtOn(q, r); };
// where to step aside to when the spot is taken
const ASIDE: [number, number][] = [[1, 0], [-1, 0], [0.8, 0.55], [-0.8, 0.55], [0.8, -0.5], [-0.8, -0.5], [1.6, 0], [-1.6, 0]]
  .map(([x, y]) => [x * MIN_GAP, y * MIN_GAP]);

type Act = { pose: Pose; label: string; at: (k: string) => Pt; w: number; night?: boolean; day?: boolean; talk?: boolean };
const near = (p: Pt, dx: number, dy = 0) => () => ({ x: p.x + dx, y: p.y + dy });

// Each bender's idle routine. `w` is the weight; night/day restrict the hours.
const ROUTINES: Record<string, Act[]> = {
  scholar: [
    { pose: "read", label: "reading on the library steps", at: near(SPOTS.library_steps, 0), w: 4, day: true },
    { pose: "practice", label: "shaping water at the oasis", at: near(SPOTS.pool, 0), w: 3 },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
  ],
  coach: [
    { pose: "meditate", label: "meditating on the temple rock", at: near(SPOTS.temple_rock, 0), w: 4 },
    { pose: "practice", label: "practicing airbending", at: near(SPOTS.temple_rock, -24 * U, 12 * U), w: 2 },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
  ],
  ledger: [
    { pose: "read", label: "checking the ledgers", at: (k) => ({ x: home(k).x - 10 * U, y: home(k).y + 16 * U }), w: 3, day: true },
    { pose: "practice", label: "working iron in the yard", at: near(SPOTS.forge_yard, 0), w: 2 },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
  ],
  foreman: [
    { pose: "guard", label: "on guard at the north gate", at: near(SPOTS.north_gate, 0), w: 4 },
    { pose: "practice", label: "raising stone in the hills", at: near(SPOTS.hills, 0), w: 2, day: true },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
  ],
  herald: [
    { pose: "talk", label: "rehearsing in the square", at: (k) => ({ x: home(k).x - 20 * U, y: home(k).y + 18 * U }), w: 2, day: true },
    { pose: "practice", label: "juggling flame", at: (k) => ({ x: home(k).x - 34 * U, y: home(k).y + 22 * U }), w: 2 },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
  ],
  scout: [
    { pose: "guard", label: "watching from the dunes", at: near(SPOTS.dune_tower, 0), w: 4 },
    { pose: "practice", label: "spinning sand", at: near(SPOTS.south_gate, 26 * U), w: 2, day: true },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
  ],
  runner: [
    { pose: "walk", label: "running errands", at: near(SPOTS.crossroads, 0), w: 2 },
    { pose: "walk", label: "running errands", at: near(SPOTS.lanes, 0), w: 2, day: true },
    { pose: "practice", label: "throwing sparks", at: near(SPOTS.crossroads, 20 * U, 14 * U), w: 2 },
    { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
  ],
};
const GUARDS = new Set(["foreman", "scout"]); // they keep watch through the night

const isNight = (now: number) => { const h = new Date(now).getHours(); return h >= 22 || h < 6; };
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const WALK_SPEED = 65 * U; // map units per second

type Plan = { act: Act; until: number; target: Pt; partner?: string };
type Pos = Pt & { arrive: number; moveMs: number; facing: 1 | -1; dir: Dir };

/** Keeps each bender's position and plan between ticks. */
export class Town {
  pos: Record<string, Pos> = {};
  plans: Record<string, Plan | null> = {};
  doneAt: Record<string, number> = {};
  prev: Record<string, TownState> = {};

  private moveTo(k: string, target: Pt, t: number): Pos {
    const cur = this.pos[k] ?? { ...home(k), arrive: 0, moveMs: 0, facing: 1 as const, dir: "s" as Dir };
    if (dist(cur, target) < 2) return (this.pos[k] = cur);
    const moveMs = Math.round((dist(cur, target) / WALK_SPEED) * 1000);
    const facing: 1 | -1 = target.x < cur.x ? -1 : 1;
    return (this.pos[k] = { ...target, arrive: t + moveMs, moveMs, facing, dir: dirOf(target.x - cur.x, target.y - cur.y) });
  }

  /** Where everyone except `skip` is headed: their plan's spot, else their current destination. */
  private others(skip: string[]): Pt[] {
    return Object.keys(DISTRICTS).filter((o) => !skip.includes(o))
      .map((o) => this.plans[o]?.target ?? this.pos[o]).filter((p): p is Pt => !!p);
  }

  /** `want`, or a nearby free spot on the same tile, if the tile has room; otherwise null.
   *  Open tiles hold 2 benders; district plazas hold any number. Nobody shares a spot. */
  private place(want: Pt, skip: string[]): Pt | null {
    const tile = tileOf(want);
    const there = this.others(skip).filter((p) => tileOf(p) === tile);
    if (!isPlaza(tile) && there.length >= PER_TILE) return null;
    const clear = (c: Pt) => tileOf(c) === tile && there.every((p) => dist(p, c) >= MIN_GAP);
    if (clear(want)) return want;
    for (const [dx, dy] of ASIDE) {
      const c = { x: want.x + dx, y: want.y + dy };
      if (clear(c)) return c;
    }
    return null;
  }

  /** A spot for a forced pose (home, bed), placed once and reused while the wish stays the same. */
  private settled: Record<string, { want: Pt; at: Pt }> = {};
  private settle(k: string, want: Pt): Pt {
    const m = this.settled[k];
    if (m && m.want.x === want.x && m.want.y === want.y) return m.at;
    const at = this.place(want, [k]) ?? want;
    this.settled[k] = { want, at };
    return at;
  }

  /** A new idle plan for `k` that respects the tile rule. */
  private choose(k: string, states: Record<string, TownState>, night: boolean, t: number): Plan {
    const until = t + 25_000 + Math.random() * 25_000;
    const options = ROUTINES[k].filter((a) => (!a.day || !night) && (!a.night || night));
    for (let tries = 0; tries < 8; tries++) {
      const pick = weighted(options);
      if (pick.talk) {
        const partner = Object.keys(DISTRICTS).find((o) => o !== k && (states[o] ?? "idle") === "idle"
          && !this.plans[o]?.partner && !(night && !GUARDS.has(o)));
        // the pair needs a tile to themselves
        const spot = partner && TALK_SPOTS.find((s) => !this.others([k, partner]).some((p) => tileOf(p) === tileOf(s)));
        if (!partner || !spot) continue;
        this.plans[partner] = { act: { ...pick, label: "talking" }, until, target: { x: spot.x + TALK_GAP, y: spot.y }, partner: k };
        return { act: pick, until, target: { x: spot.x - TALK_GAP, y: spot.y }, partner };
      }
      const at = this.place(pick.at(k), [k]);
      if (at) return { act: pick, until, target: at };
    }
    // everywhere busy: wait at home
    return { act: { pose: "stand", label: "taking a break", at: home, w: 0 }, until: t + 10_000, target: this.place(home(k), [k]) ?? home(k) };
  }

  step(states: Record<string, TownState>, now: number | null): Record<string, Actor> {
    const t = Date.now();
    const night = now ? isNight(now) : false;
    const out: Record<string, Actor> = {};

    for (const k of Object.keys(DISTRICTS)) {
      const st = states[k] ?? "idle";
      if (this.prev[k] !== "done" && st === "done") this.doneAt[k] = t;
      this.prev[k] = st;

      // 1. Work state wins.
      let forced: { pose: Pose; label: string } | null = null;
      if (st === "working") forced = { pose: "work", label: "working on a task" };
      else if (st === "failed") forced = { pose: "slump", label: "task failed" };
      else if (st === "asleep") forced = { pose: "sleep", label: "asleep (3+ days quiet)" };
      else if (st === "done" && t - (this.doneAt[k] ?? 0) < 8000) forced = { pose: "celebrate", label: "finished a task" };
      else if (night && !GUARDS.has(k)) forced = { pose: "sleep", label: "resting for the night" };

      if (forced) {
        const partner = this.plans[k]?.partner;
        if (partner && this.plans[partner]?.partner === k) this.plans[partner] = null; // release the partner
        this.plans[k] = null;
        const p = this.moveTo(k, this.settle(k, forced.pose === "sleep" ? { x: home(k).x - 4 * U, y: home(k).y + 6 * U } : home(k)), t);
        const moving = t < p.arrive;
        out[k] = { x: p.x, y: p.y, pose: moving ? "walk" : forced.pose, facing: p.facing, moveMs: p.moveMs,
          dir: moving ? p.dir : "s",
          label: moving ? "heading home" : forced.label };
        continue;
      }

      // 2. Idle routine: keep the current plan until it runs out, then pick a new one.
      let plan = this.plans[k];
      if (!plan || t > plan.until || (plan.partner && this.plans[plan.partner]?.partner !== k)) {
        plan = this.choose(k, states, night, t);
        this.plans[k] = plan;
      }
      const p = this.moveTo(k, plan.target, t);
      const moving = t < p.arrive;
      const partnerPos = plan.partner ? this.pos[plan.partner] : null;
      const facing: 1 | -1 = !moving && partnerPos ? (partnerPos.x < p.x ? -1 : 1) : p.facing;
      // walking: direction of travel; talking: toward the partner; otherwise face the camera
      const dir: Dir = moving ? p.dir : partnerPos ? dirOf(partnerPos.x - p.x, partnerPos.y - p.y) : "s";
      const partnerName = plan.partner ? DISTRICTS[plan.partner].name.split(" ")[0] : "";
      // an errand is walking from place to place: on arrival, stand and set off again soon,
      // never walk in place
      const errand = plan.act.pose === "walk";
      if (errand && !moving) plan.until = Math.min(plan.until, t + 1500);
      out[k] = {
        x: p.x, y: p.y, facing, dir, moveMs: p.moveMs, partner: plan.partner,
        pose: moving ? "walk" : errand ? "stand" : plan.act.pose,
        label: moving ? "walking" : plan.partner ? `talking with ${partnerName}` : plan.act.label,
      };
    }
    return out;
  }

  /** When the next walking bender arrives (ms timestamp), or null if nobody is walking. */
  nextArrival(t: number): number | null {
    const times = Object.values(this.pos).map((p) => p.arrive).filter((a) => a > t);
    return times.length ? Math.min(...times) : null;
  }
}

/** Position, pose and activity for every bender: stepped twice a second, and again the moment
 *  anyone arrives, so nobody keeps walking in place after reaching their spot. */
export function useTownLife(states: Record<string, TownState>, now: number | null): Record<string, Actor> {
  const [actors, setActors] = useState<Record<string, Actor>>({});
  const latest = useRef({ states, now });
  useEffect(() => { latest.current = { states, now }; }, [states, now]);
  useEffect(() => {
    const town = new Town();
    // keep the old object for any bender that didn't change, and skip the update entirely
    // when nobody did: the map then re-renders only when something actually moves
    let wake: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const next = town.step(latest.current.states, latest.current.now);
      // keep the old object for any bender that didn't change, and skip the update entirely
      // when nobody did: the map then re-renders only when something actually moves
      setActors((prev) => {
        let changed = Object.keys(prev).length !== Object.keys(next).length;
        const merged: Record<string, Actor> = {};
        for (const k of Object.keys(next)) {
          if (prev[k] && sameActor(prev[k], next[k])) merged[k] = prev[k];
          else { merged[k] = next[k]; changed = true; }
        }
        return changed ? merged : prev;
      });
      // step again right as the next walker arrives (the CSS move ends then)
      clearTimeout(wake);
      const t = Date.now(), at = town.nextArrival(t);
      if (at !== null && at - t < 500) wake = setTimeout(tick, at - t + 10);
    };
    const first = setTimeout(tick, 0);
    const iv = setInterval(tick, 500);
    return () => { clearTimeout(first); clearInterval(iv); clearTimeout(wake); };
  }, []);
  return actors;
}

const sameActor = (a: Actor, b: Actor) =>
  a.x === b.x && a.y === b.y && a.pose === b.pose && a.dir === b.dir && a.facing === b.facing
  && a.moveMs === b.moveMs && a.label === b.label && a.partner === b.partner;

function weighted<T extends { w: number }>(xs: T[]): T {
  const total = xs.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total;
  for (const x of xs) { r -= x.w; if (r <= 0) return x; }
  return xs[xs.length - 1];
}
