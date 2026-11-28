"use client";
import { memo } from "react";
import { HEX } from "@/lib/hex";
import { SPECIES, type Animal } from "@/lib/wildlife";
import { wildlifeSheet, type Dir } from "@/lib/sprites";

// Same scale as the benders: a 256 px frame shows at the bender's sprite size.
const K = Math.round((64 * HEX) / 56) / 256;
const U = HEX / 56;
const DIRS: Dir[] = ["s", "se", "e", "ne", "n", "nw", "w", "sw"];
const WEST = new Set<Dir>(["sw", "w", "nw"]);
const SHADOW: Record<string, number> = { sandhorn: 11, hopper: 6, frillback: 13, snail: 15, duskwing: 7, serpent: 18 };

/** One creature: its 8-direction stand and walk rows, and its idle and special loops
 *  (rows 9-10 face south-east, rows 11-12 face south-west for animals facing west). */
export const WildAnimal = memo(function WildAnimal({ a, ox, oy, z }: { a: Animal; ox: number; oy: number; z: number }) {
  const src = wildlifeSheet(a.species);
  const sp = SPECIES[a.species];
  if (!src || !sp) return null;
  const size = sp.cell * K, d = DIRS.indexOf(a.dir);
  const loop = a.act === "walk" ? { row: 1 + d, ms: sp.walkMs, flip: false }
    : a.act === "idle" ? { row: WEST.has(a.dir) ? 11 : 9, ms: sp.idleMs, flip: false }
    : a.act === "special" ? { row: WEST.has(a.dir) ? 12 : 10, ms: sp.specialMs, flip: false }
    : null;
  const x0 = -(loop ? 0 : d) * size, y0 = -(loop ? loop.row : 0) * size;
  const rx = SHADOW[a.species] * U;
  return (
    <div className="pointer-events-none absolute left-0 top-0" aria-hidden
      style={{ transform: `translate3d(${a.x - ox}px, ${a.y - oy}px, 0)`, transition: `transform ${a.moveMs}ms linear`, willChange: "transform", zIndex: z }}>
      <div className="absolute rounded-[50%] bg-black/25" style={{ left: -rx, top: -2.5 * U, width: rx * 2, height: 5 * U }} />
      <div className="absolute overflow-hidden"
        style={{ left: -sp.anchor[0] * K, top: -sp.anchor[1] * K, width: size, height: size, transform: loop?.flip ? "scaleX(-1)" : undefined }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" draggable={false} decoding="sync" className={loop ? "sheet" : undefined}
          style={{
            position: "absolute", left: 0, top: 0, width: size * 8, height: size * 13, maxWidth: "none",
            transform: `translate(${x0}px, ${y0}px)`,
            ...(loop ? { ["--x0" as string]: `${x0}px`, ["--y0" as string]: `${y0}px`, ["--shift" as string]: `${-8 * size}px`,
              ["--n" as string]: 8, animationDuration: `${loop.ms}ms` } : {}),
          }} />
      </div>
    </div>
  );
});
