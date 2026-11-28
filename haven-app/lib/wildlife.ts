"use client";
import { useEffect, useRef, useState } from "react";
import { HEX, hexToPixel, pixelToHex } from "./hex";
import { BLOCKED, EDGE_LIST, key, parse, step, type Terrain } from "./terrain";
import type { MapDef } from "./maps";
import { dirOf, type Dir } from "./sprites";

// Wildlife: original desert creatures that live outside the city walls. Purely visual.
// Each animal keeps to a small home range on terrain that suits it. Every move is checked
// along its whole path, so an animal never sets foot inside a town or in the water.

/** One creature and its sheet (public/assets/wildlife/<id>), laid out like the bender sheets:
 *  row 0 standing in S, SE, E, NE, N, NW, W, SW; rows 1-8 an 8-frame walk per direction;
 *  rows 9-10 the idle loop and special action facing SE, rows 11-12 the same facing SW. */
export type Species = {
  id: string; name: string;
  cell: number;                    // frame size in sheet px
  anchor: [number, number];        // the ground point under the body, in frame px
  speed: number;                   // map units per second
  range: number;                   // hexes from home
  rest: [number, number];          // seconds between moves
  walkMs: number; idleMs: number; specialMs: number; // one loop of each row
  special: string;                 // what the special action is, in words
  habitat: Terrain[];
  active?: "day" | "dusk";         // "dusk": flies day and night, busiest at dusk and night (default: rests at night)
};
export const SPECIES: Record<string, Species> = {
  sandhorn: { id: "sandhorn", name: "Sandhorn", cell: 256, anchor: [128, 184], speed: 20, range: 3, rest: [4, 10],
    walkMs: 900, idleMs: 1800, specialMs: 2200, special: "grazing", habitat: ["dunes", "rocky", "mesa", "acacia"] },
  hopper: { id: "hopper", name: "Dune hopper", cell: 256, anchor: [128, 176], speed: 42, range: 2, rest: [2, 7],
    walkMs: 560, idleMs: 1400, specialMs: 2000, special: "sitting up to look around", habitat: ["dunes", "palm", "acacia", "crystal"] },
  frillback: { id: "frillback", name: "Frillback", cell: 320, anchor: [160, 164], speed: 16, range: 2, rest: [5, 12],
    walkMs: 1000, idleMs: 2000, specialMs: 1800, special: "flaring its frill", habitat: ["ruins", "rocky", "mesa", "dunes"] },
  snail: { id: "snail", name: "Mesa snail", cell: 320, anchor: [160, 170], speed: 4, range: 1, rest: [10, 25],
    walkMs: 1800, idleMs: 2600, specialMs: 2400, special: "hiding in its shell", habitat: ["rocky", "mesa", "crystal", "dunes"] },
  duskwing: { id: "duskwing", name: "Duskwing", cell: 256, anchor: [128, 204], speed: 34, range: 3, rest: [2, 6],
    walkMs: 640, idleMs: 1600, specialMs: 1400, special: "swooping", active: "dusk", habitat: ["palm", "acacia", "dunes", "crystal"] },
  serpent: { id: "serpent", name: "Glassfin serpent", cell: 384, anchor: [192, 220], speed: 14, range: 2, rest: [6, 16],
    walkMs: 1200, idleMs: 2200, specialMs: 2000, special: "rearing to hiss", habitat: ["ruins", "well", "rocky", "dunes"] },
};
/** How often a resting animal does its special action instead of idling. */
const SPECIAL_CHANCE = 0.35;
// how many of each to place: [species, groups, animals per group]
// the Glassfin serpent is rare: one per map, near ruins and wells
const CENSUS: [string, number, number][] = [["sandhorn", 2, 3], ["hopper", 4, 1], ["frillback", 2, 1], ["snail", 2, 1], ["duskwing", 3, 1], ["serpent", 1, 1]];

/** What an animal is doing: walking, its idle loop, its special action, or standing still (night). */
export type Act = "walk" | "idle" | "special" | "stand";
export type Animal = {
  id: string; species: string; x: number; y: number;
  dir: Dir; moving: boolean; moveMs: number; act: Act;
};

function hash(a: number, b: number, seed: number) {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seed, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const hexDist = (a: string, b: string) => {
  const [q1, r1] = parse(a), [q2, r2] = parse(b);
  return Math.max(Math.abs(q1 - q2), Math.abs(r1 - r2), Math.abs(q1 + r1 - q2 - r2));
};

/** Land outside the walls an animal may stand on: not the town or the ring around it,
 *  not water, not mountains or crystal spires, not a road. */
export function wildGround(map: MapDef): Map<string, Terrain> {
  const near = new Set(map.plan.region);
  for (const k of map.plan.region) for (const e of EDGE_LIST) near.add(step(k, e));
  const roads = new Set(map.roads.keys());
  const out = new Map<string, Terrain>();
  for (const { q, r, t } of map.tiles) {
    const k = key(q, r);
    if (near.has(k) || roads.has(k) || BLOCKED.has(t) || t === "ocean" || t.startsWith("coast")) continue;
    out.set(k, t);
  }
  return out;
}

/** Keeps every animal's position between ticks. */
export class Wilds {
  animals: (Animal & { home: string; arrive: number; restUntil: number })[] = [];
  private ground: Map<string, Terrain>;
  constructor(map: MapDef, seed = 7) {
    this.ground = wildGround(map);
    const tiles = [...this.ground.keys()].sort();
    const taken: string[] = [];
    let n = 0;
    for (const [id, groups, per] of CENSUS) {
      const sp = SPECIES[id];
      const fits = tiles.filter((k) => sp.habitat.includes(this.ground.get(k)!));
      for (let g = 0; g < groups; g++) {
        // a home spread away from the other groups, chosen the same way on every load
        const start = Math.floor(hash(g, n, seed) * fits.length);
        let home: string | undefined;
        for (let i = 0; i < fits.length && !home; i++) {
          const k = fits[(start + i * 7) % fits.length];
          if (taken.every((t) => hexDist(t, k) >= 5)) home = k;
        }
        if (!home) continue;
        taken.push(home);
        for (let a = 0; a < per; a++) {
          const [q, r] = parse(home), p = hexToPixel(q, r);
          const jx = (hash(a, g, seed + 1) - 0.5) * HEX * 0.9, jy = (hash(g, a, seed + 2) - 0.5) * HEX * 0.5;
          const at = { x: p.x + jx, y: p.y + jy };
          const ok = this.clear(at, at);
          const dirs: Dir[] = ["s", "se", "sw", "e", "w"];
          this.animals.push({ id: `${id}-${g}-${a}`, species: id, x: ok ? at.x : p.x, y: ok ? at.y : p.y,
            dir: dirs[Math.floor(hash(a, g, seed + 5) * dirs.length)], moving: false, moveMs: 0, act: "idle", home, arrive: 0, restUntil: 0 });
          n++;
        }
      }
    }
  }

  /** True if the straight walk from a to b stays on wild ground the whole way, with a body's
   *  width to spare: the center line and a line 3 map units to each side, checked every unit. */
  clear(a: { x: number; y: number }, b: { x: number; y: number }) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(4, Math.ceil(d));
    const nx = d ? (-(b.y - a.y) / d) * 3 : 0, ny = d ? ((b.x - a.x) / d) * 3 : 0;
    for (let i = 0; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n, y = a.y + ((b.y - a.y) * i) / n;
      for (const s of [0, 1, -1]) {
        const h = pixelToHex(x + nx * s, y + ny * s);
        if (!this.ground.has(key(h.q, h.r))) return false;
      }
    }
    return true;
  }

  /** `phase`: the time of day. Most animals move by day and stand still at night; the
   *  Duskwing is the other way round, flying at dusk and night and resting by day. */
  step(t: number, phase: "day" | "dawn" | "dusk" | "night"): Animal[] {
    const night = phase === "night";
    for (const an of this.animals) {
      const sp = SPECIES[an.species];
      if (an.moving && t >= an.arrive) {
        an.moving = false;
        an.act = Math.random() < SPECIAL_CHANCE ? "special" : "idle";
        const busy = sp.active === "dusk" && (phase === "dusk" || phase === "night") ? 0.5 : 1; // dusk fliers rest less then
        an.restUntil = t + (sp.rest[0] + Math.random() * (sp.rest[1] - sp.rest[0])) * 1000 * busy;
      }
      const awake = sp.active === "dusk" || !night; // a resting Duskwing keeps fluttering (its idle loop)
      if (!an.moving) an.act = !awake ? "stand" : an.act === "stand" ? "idle" : an.act; // still while asleep
      if (an.moving || !awake || t < an.restUntil) continue;
      // a nearby spot inside the home range, reachable in a straight line over wild ground
      const here = pixelToHex(an.x, an.y), hk = key(here.q, here.r);
      for (let tries = 0; tries < 6; tries++) {
        const [hq, hr] = parse(an.home);
        const dq = Math.round((Math.random() - 0.5) * 2 * sp.range), dr = Math.round((Math.random() - 0.5) * 2 * sp.range);
        const k = key(hq + dq, hr + dr);
        if (!this.ground.has(k) || hexDist(k, an.home) > sp.range || hexDist(k, hk) > 2) continue;
        const [q, r] = parse(k), c = hexToPixel(q, r);
        const to = { x: c.x + (Math.random() - 0.5) * HEX * 0.8, y: c.y + (Math.random() - 0.5) * HEX * 0.45 };
        if (!this.clear(an, to)) continue;
        const d = Math.hypot(to.x - an.x, to.y - an.y);
        if (d < 6) continue;
        an.dir = dirOf(to.x - an.x, to.y - an.y);
        an.moveMs = Math.round((d / sp.speed) * 1000);
        an.arrive = t + an.moveMs;
        an.x = to.x; an.y = to.y; an.moving = true; an.act = "walk";
        break;
      }
      if (!an.moving) an.restUntil = t + 2000;
    }
    return this.animals.map(({ id, species, x, y, dir, moving, moveMs, act }) => ({ id, species, x, y, dir, moving, moveMs, act }));
  }

  /** When the next walking animal arrives (ms timestamp), or null. */
  nextArrival(t: number): number | null {
    const times = this.animals.filter((a) => a.moving && a.arrive > t).map((a) => a.arrive);
    return times.length ? Math.min(...times) : null;
  }
}

/** Every animal on this map, stepped about once a second (they rest at night). */
export function useWildlife(map: MapDef, phase: "day" | "dawn" | "dusk" | "night"): Animal[] {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const nightRef = useRef(phase);
  useEffect(() => { nightRef.current = phase; }, [phase]);
  useEffect(() => {
    const wilds = new Wilds(map);
    let prev: Animal[] = [];
    let wake: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const next = wilds.step(Date.now(), nightRef.current);
      // keep unchanged animals as the same object, so only movers re-render
      const merged = next.map((a, i) => {
        const p = prev[i];
        return p && p.x === a.x && p.y === a.y && p.act === a.act && p.dir === a.dir ? p : a;
      });
      if (merged.some((a, i) => a !== prev[i]) || merged.length !== prev.length) setAnimals(merged);
      prev = merged;
      clearTimeout(wake);
      const t = Date.now(), at = wilds.nextArrival(t);
      if (at !== null && at - t < 900) wake = setTimeout(tick, at - t + 10);
    };
    tick();
    const iv = setInterval(tick, 900);
    return () => { clearInterval(iv); clearTimeout(wake); };
  }, [map]);
  return animals;
}
