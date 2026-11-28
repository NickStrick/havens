"use client";
import { useEffect, useRef, useState } from "react";
import { CREW } from "./districts";
import { HEX, hexToPixel, pixelToHex } from "./hex";
import { parse } from "./terrain";
import type { TownPlan } from "./town";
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
/** Sahrin, the executive assistant, who checks everyone's work and helps when a task fails. */
export const AIDE = "aide";

// Tile rule: at most 2 benders on an open tile, any number on a district plaza,
// and never two on the same spot.
const PER_TILE = 2;
const MIN_GAP = 30 * U; // map units between two benders sharing a tile
const TALK_GAP = 16 * U;
const tileOf = (p: Pt) => { const h = pixelToHex(p.x, p.y); return `${h.q},${h.r}`; };
// where to step aside to when the spot is taken
const ASIDE: [number, number][] = [[1, 0], [-1, 0], [0.8, 0.55], [-0.8, 0.55], [0.8, -0.5], [-0.8, -0.5], [1.6, 0], [-1.6, 0]]
  .map(([x, y]) => [x * MIN_GAP, y * MIN_GAP]);

type Act = { pose: Pose; label: string; at: (k: string) => Pt; w: number; night?: boolean; day?: boolean; talk?: boolean };
const near = (p: Pt, dx: number, dy = 0) => () => ({ x: p.x + dx, y: p.y + dy });
const at = (k: string, dx = 0, dy = 0) => { const [q, r] = parse(k); return px(q, r, dx, dy); };

/** Where everything happens in this town: homes, activity spots, meeting spots and each
 *  bender's idle routine. Every spot is inside the wall or on a gate, from the town plan. */
function layout(plan: TownPlan) {
  const home = (k: string) => { const d = plan.districts[k]; return px(d.q, d.r, 40, 4); };
  const y = plan.yards;
  // a gate spot just inside the gatehouse, toward the town
  const gateSpot = (i: number, side = 0) => {
    const g = plan.gates[i % plan.gates.length], p = hexToPixel(g.q, g.r);
    const dx = plan.center.x - p.x, dy = plan.center.y - p.y, n = Math.hypot(dx, dy) || 1;
    return { x: p.x + (dx / n) * 16 * U + side * U, y: p.y + (dy / n) * 16 * U };
  };
  const scout = plan.districts.scout;
  const SPOTS = {
    market: at(y.square, 0, 8),                    // the oasis town square
    pool: at(y.square, 20, 14),                    // the oasis edge, for waterbending
    library_steps: (() => { const d = plan.districts.scholar; return px(d.q, d.r, -6, 26); })(),
    temple_rock: at(y.rock, 8, 6),                 // Suri's rock beside the Wind Temple
    lanes: at(y.lanes ?? y.square, 0, 6),
    guard_gate: gateSpot(0),                       // Tovan's watch
    far_gate: gateSpot(1, 26),
    dune_tower: px(scout.q, scout.r, -28, 14),     // on the Dune Watch plaza, in the wall
    hills: at(y.field ?? y.rock, 0, 6),            // Tovan's stone field
    forge_yard: at(y.yard ?? y.square, 8, 2),
    crossroads: at(y.crossroads ?? y.square, 0, 4),
    juggle: at(y.juggle ?? y.square, 0, 6),
    sanctum: at(y.sanctum ?? y.square, 0, 4),
  };
  const guardGate = plan.gates[0]?.name ?? "gate";
  // a district plaza for Sahrin's rounds, beside the building
  const districtSpot = () => {
    const ds = Object.values(plan.districts), d = ds[Math.floor(Math.random() * ds.length)];
    return px(d.q, d.r, -30, 14);
  };
  // Places where two idle benders meet to talk, in order of preference. A pair only
  // meets on a tile nobody else is using.
  const talk = plan.talk.map((k, i) => at(k, 0, i === 0 ? 8 : 4));

  // Each bender's idle routine. `w` is the weight; night/day restrict the hours.
  const routines: Record<string, Act[]> = {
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
      { pose: "guard", label: `on guard at the ${guardGate}`, at: near(SPOTS.guard_gate, 0), w: 4 },
      { pose: "practice", label: "raising stone in the field", at: near(SPOTS.hills, 0), w: 2, day: true },
      { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
    ],
    herald: [
      { pose: "talk", label: "rehearsing in the square", at: (k) => ({ x: home(k).x - 20 * U, y: home(k).y + 18 * U }), w: 2, day: true },
      { pose: "practice", label: "juggling flame", at: near(SPOTS.juggle, 0), w: 2 },
      { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
    ],
    scout: [
      { pose: "guard", label: "watching from the tower", at: near(SPOTS.dune_tower, 0), w: 4 },
      { pose: "practice", label: "spinning sand by the gate", at: near(SPOTS.far_gate, 0), w: 2, day: true },
      { pose: "talk", label: "talking", at: () => SPOTS.market, w: 1, talk: true, day: true },
    ],
    runner: [
      { pose: "walk", label: "running errands", at: near(SPOTS.crossroads, 0), w: 2 },
      { pose: "walk", label: "running errands", at: near(SPOTS.lanes, 0), w: 2, day: true },
      { pose: "practice", label: "throwing sparks", at: near(SPOTS.lanes, 20 * U, 14 * U), w: 2 },
      { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
    ],
    aide: [
      { pose: "meditate", label: "meditating in the sanctum", at: (k) => ({ x: home(k).x - 40 * U, y: home(k).y + 10 * U }), w: 3 },
      { pose: "stand", label: "checking in on the districts", at: districtSpot, w: 4, day: true },
      { pose: "read", label: "going over everyone's work", at: near(SPOTS.library_steps, 30 * U), w: 3, day: true },
      { pose: "practice", label: "bending all seven elements", at: near(SPOTS.sanctum, 0), w: 2 },
      { pose: "talk", label: "talking", at: () => SPOTS.market, w: 2, talk: true, day: true },
    ],
  };
  // visits to the town places (market, garden, ...), on the edge of each place's plaza
  const place = (k: string, dx: number, dy: number) => { const m = plan.amenities[k]; return m ? px(m.q, m.r, dx, dy) : null; };
  const visits: [string, Pose, string, Pt | null, number, boolean][] = [
    ["scholar", "read", "reading in the garden", place("garden", -22, 18), 2, true],
    ["coach", "meditate", "meditating in the garden", place("garden", 24, 14), 3, false],
    ["ledger", "read", "counting stalls at the market", place("market", -26, 16), 2, true],
    ["foreman", "practice", "drilling at the training yard", place("training", -24, 14), 2, true],
    ["herald", "practice", "practicing fire forms at the training yard", place("training", 24, 16), 2, true],
    ["herald", "talk", "trying out hooks on the market crowd", place("market", 22, 18), 2, true],
    ["scout", "stand", "checking on the animal pen", place("pen", -20, 18), 3, true],
    ["runner", "walk", "delivering in the neighborhood", place("neighborhood", 0, 20), 2, true],
    ["runner", "walk", "running to the market", place("market", 0, 24), 2, true],
    ["aide", "stand", "walking the farm rows", place("farm", -24, 16), 2, true],
  ];
  for (const [who, pose, label, spot, w, day] of visits)
    if (spot && routines[who]) routines[who].push({ pose, label, at: near(spot, 0), w, day });

  const isPlaza = (tile: string) => plan.districtAt.has(tile);
  return { home, routines, talk, isPlaza };
}

const GUARDS = new Set(["foreman", "scout"]); // they keep watch through the night

const isNight = (now: number) => { const h = new Date(now).getHours(); return h >= 22 || h < 6; };
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const WALK_SPEED = 65 * U; // map units per second

type Plan = { act: Act; until: number; target: Pt; partner?: string };
type Pos = Pt & { arrive: number; moveMs: number; facing: 1 | -1; dir: Dir };

/** Keeps each bender's position and plan between ticks. */
export class Town {
  private L: ReturnType<typeof layout>;
  constructor(plan: TownPlan) { this.L = layout(plan); }
  pos: Record<string, Pos> = {};
  plans: Record<string, Plan | null> = {};
  doneAt: Record<string, number> = {};
  prev: Record<string, TownState> = {};

  private moveTo(k: string, target: Pt, t: number): Pos {
    const cur = this.pos[k] ?? { ...this.L.home(k), arrive: 0, moveMs: 0, facing: 1 as const, dir: "s" as Dir };
    if (dist(cur, target) < 2) return (this.pos[k] = cur);
    const moveMs = Math.round((dist(cur, target) / WALK_SPEED) * 1000);
    const facing: 1 | -1 = target.x < cur.x ? -1 : 1;
    return (this.pos[k] = { ...target, arrive: t + moveMs, moveMs, facing, dir: dirOf(target.x - cur.x, target.y - cur.y) });
  }

  /** Where everyone except `skip` is headed: their plan's spot, else their current destination. */
  private others(skip: string[]): Pt[] {
    return Object.keys(CREW).filter((o) => !skip.includes(o))
      .map((o) => this.plans[o]?.target ?? this.pos[o]).filter((p): p is Pt => !!p);
  }

  /** `want`, or a nearby free spot on the same tile, if the tile has room; otherwise null.
   *  Open tiles hold 2 benders; district plazas hold any number. Nobody shares a spot. */
  private place(want: Pt, skip: string[]): Pt | null {
    const tile = tileOf(want);
    const there = this.others(skip).filter((p) => tileOf(p) === tile);
    if (!this.L.isPlaza(tile) && there.length >= PER_TILE) return null;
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
    const options = this.L.routines[k].filter((a) => (!a.day || !night) && (!a.night || night));
    for (let tries = 0; tries < 8; tries++) {
      const pick = weighted(options);
      if (pick.talk) {
        const partner = Object.keys(CREW).find((o) => o !== k && (states[o] ?? "idle") === "idle"
          && !this.plans[o]?.partner && !(night && !GUARDS.has(o)));
        // the pair needs a tile to themselves
        const spot = partner && this.L.talk.find((s) => !this.others([k, partner]).some((p) => tileOf(p) === tileOf(s)));
        if (!partner || !spot) continue;
        this.plans[partner] = { act: { ...pick, label: "talking" }, until, target: { x: spot.x + TALK_GAP, y: spot.y }, partner: k };
        return { act: pick, until, target: { x: spot.x - TALK_GAP, y: spot.y }, partner };
      }
      const at = this.place(pick.at(k), [k]);
      if (at) return { act: pick, until, target: at };
    }
    // everywhere busy: wait at home
    return { act: { pose: "stand", label: "taking a break", at: this.L.home, w: 0 }, until: t + 10_000, target: this.place(this.L.home(k), [k]) ?? this.L.home(k) };
  }

  /** `chatting`: Nick has the chat open, so Sahrin stands at her sanctum talking with him. */
  step(states: Record<string, TownState>, now: number | null, chatting = false): Record<string, Actor> {
    const t = Date.now();
    const night = now ? isNight(now) : false;
    const out: Record<string, Actor> = {};

    for (const k of Object.keys(CREW)) {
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

      // Sahrin drops everything (sleep included) to stand beside a bender whose task failed.
      // She works there while her help task runs, and talks it through otherwise.
      let spot: Pt | null = null, helping: string | null = null;
      if (k === AIDE && st !== "failed") {
        helping = Object.keys(CREW).find((o) => o !== k && states[o] === "failed" && this.pos[o]) ?? null;
        if (helping) {
          const name = CREW[helping].name.split(" ")[0], at = this.pos[helping];
          forced = st === "working" ? { pose: "work", label: `fixing ${name}'s failed task` } : { pose: "talk", label: `looking into ${name}'s failed task` };
          spot = this.settle(k, { x: at.x - 30 * U, y: at.y + 4 * U }); // plaza side: the bender stands near its east edge
        }
      }

      if (k === AIDE && chatting && !helping && st !== "working" && st !== "failed") forced = { pose: "talk", label: "talking with Nick" };

      if (forced) {
        const partner = this.plans[k]?.partner;
        if (partner && this.plans[partner]?.partner === k) this.plans[partner] = null; // release the partner
        this.plans[k] = null;
        const p = this.moveTo(k, spot ?? this.settle(k, forced.pose === "sleep" ? { x: this.L.home(k).x - 4 * U, y: this.L.home(k).y + 6 * U } : this.L.home(k)), t);
        const moving = t < p.arrive;
        const toward = helping && this.pos[helping];
        out[k] = { x: p.x, y: p.y, pose: moving ? "walk" : forced.pose, moveMs: p.moveMs,
          facing: !moving && toward ? (toward.x < p.x ? -1 : 1) : p.facing,
          dir: moving ? p.dir : toward ? dirOf(toward.x - p.x, toward.y - p.y) : "s",
          label: moving ? (helping ? `on her way to help ${CREW[helping].name.split(" ")[0]}` : "heading home") : forced.label };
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
      const partnerName = plan.partner ? CREW[plan.partner].name.split(" ")[0] : "";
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
export function useTownLife(states: Record<string, TownState>, now: number | null, chatting: boolean, plan: TownPlan): Record<string, Actor> {
  const [actors, setActors] = useState<Record<string, Actor>>({});
  const latest = useRef({ states, now, chatting });
  useEffect(() => { latest.current = { states, now, chatting }; }, [states, now, chatting]);
  useEffect(() => {
    const town = new Town(plan);
    // keep the old object for any bender that didn't change, and skip the update entirely
    // when nobody did: the map then re-renders only when something actually moves
    let wake: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const next = town.step(latest.current.states, latest.current.now, latest.current.chatting);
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
  }, [plan]);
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
