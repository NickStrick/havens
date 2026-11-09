"use client";
import { memo, useEffect, useRef } from "react";
import { DISTRICTS } from "@/lib/districts";
import { hexDisk, hexPoints, hexToPixel, tileArt, HEX } from "@/lib/hex";
import { GATES, ROADS, SEA, WALLS, fillFor, isDistrict, key, terrainAt } from "@/lib/terrain";
import { skyTint, type TownState } from "@/lib/ellora";
import type { Actor } from "@/lib/life";
import { benderSources, nightSources, overlay, terrainTile } from "@/lib/sprites";
import { BASE, MAX_ZOOM, MIN_ZOOM, useCamera } from "@/lib/camera";
import { DistrictSprite } from "./DistrictSprite";
import { BenderActor } from "./BenderActor";

export type Pick = { key: string; kind: "bender" | "district" } | null;

// Depth: lower on screen draws on top. CSS z-index needs integers, so offset map y.
const depth = (y: number) => 1000 + Math.round(y);
/** A board's box in world pixels (the world element's origin is BASE's top-left corner). */
const box = (x: number, y: number) => { const a = tileArt(x, y); return { left: a.x - BASE.x, top: a.y - BASE.y, width: a.width, height: a.height }; };

export default function Ellora({ selected, onSelect, now, doneCounts, states, actors }: {
  selected: Pick; onSelect: (p: Pick) => void; now: number | null;
  doneCounts: Record<string, number>; states: Record<string, TownState>; actors: Record<string, Actor>;
}) {
  const tint = skyTint(now);
  const night = tint.label === "Night";
  const container = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { zoom, zoomBy, reset, bind, onKeyDown } = useCamera(container, world);

  // Decode every bender image right away, and keep them referenced so the browser keeps them.
  useEffect(() => {
    const keep = benderSources().map((src) => { const i = new Image(); i.src = src; i.decode().catch(() => {}); return i; });
    return () => { keep.length = 0; };
  }, []);

  // Fetch the night art in the background once the day map is up, so switching is instant.
  useEffect(() => {
    const go = () => nightSources().forEach((src) => { const i = new Image(); i.decoding = "async"; i.src = src; });
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const id = ric ? ric(go) : window.setTimeout(go, 1500);
    return () => { if (!ric) clearTimeout(id); };
  }, []);

  const choose = (p: NonNullable<Pick>) => (e: React.SyntheticEvent) => {
    e.stopPropagation();
    onSelect(selected?.key === p.key && selected.kind === p.kind ? null : p);
  };
  const sel = selected?.key ?? null;

  return (
    <div ref={container} tabIndex={0} onKeyDown={onKeyDown} {...bind} onClick={() => onSelect(null)}
      role="application" aria-label="Ellora map. Plus and minus zoom, arrow keys pan, 0 resets the view."
      className={`relative h-full w-full touch-none select-none overflow-hidden outline-none ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={{ background: night ? "#1544c8" : "#3a8ddd" /* the ocean tile's own blue */, transition: "background 1s" }}>

      {/* the world: everything in map units, moved and scaled by the camera */}
      <div ref={world} className="absolute left-0 top-0 origin-top-left" style={{ width: BASE.w, height: BASE.h }}>
        <svg width={BASE.w} height={BASE.h} viewBox={`${BASE.x} ${BASE.y} ${BASE.w} ${BASE.h}`}
          className="absolute left-0 top-0 overflow-visible" role="img" aria-label="Ellora: a walled hex map town with one district per bender">
          <Terrain night={night} />
          {selected?.kind === "district" && DISTRICTS[selected.key] && (() => {
            const p = hexToPixel(DISTRICTS[selected.key].q, DISTRICTS[selected.key].r);
            return <polygon points={hexPoints(p.x, p.y, HEX - 3)} fill="none" stroke="#fff" strokeWidth={3} className="sel-pulse" />;
          })()}
        </svg>

        <Walls night={night} />
        {Object.entries(DISTRICTS).map(([k]) => (
          <District key={k} agent={k} night={night} done={doneCounts[k] ?? 0} selected={sel === k}
            pressed={selected?.kind === "district" && sel === k} onPick={choose({ key: k, kind: "district" })} />
        ))}
        {Object.entries(actors).map(([k, a]) => (
          <BenderActor key={k} agent={k} actor={a} element={DISTRICTS[k].element} color={DISTRICTS[k].color}
            state={states[k]} selected={selected?.kind === "bender" && sel === k} z={depth(a.y)}
            onClick={choose({ key: k, kind: "bender" })} title={`${DISTRICTS[k].name}: ${a.label}`} />
        ))}
      </div>

      {/* time of day and vignette, fixed to the screen */}
      <div className="pointer-events-none absolute inset-0" style={{ background: tint.color, opacity: tint.opacity, transition: "opacity 2s" }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.5) 100%)" }} />
      <svg className="pointer-events-none absolute bottom-4 right-4 opacity-70" width={40} height={48} viewBox="-20 -28 40 48" aria-hidden>
        <circle r={16} fill="#00000055" stroke="#ffffff60" />
        <path d="M0,-12 L4,0 L0,12 L-4,0Z" fill="#fff" opacity={0.85} />
        <text y={-19} textAnchor="middle" fontSize={9} fill="#fff">N</text>
      </svg>

      {/* zoom controls */}
      <div className="absolute right-3 top-16 flex flex-col overflow-hidden rounded-md border border-white/15 bg-black/55 text-[#e8e2d0] shadow"
        onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Zoom in" title="Zoom in (+)" disabled={zoom >= MAX_ZOOM}
          onClick={() => zoomBy(1.4)} className="h-11 w-11 text-xl hover:bg-white/10 disabled:opacity-40">+</button>
        <button type="button" aria-label="Zoom out" title="Zoom out (-)" disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomBy(1 / 1.4)} className="h-11 w-11 border-t border-white/15 text-xl hover:bg-white/10 disabled:opacity-40">−</button>
        <button type="button" aria-label="Reset view" title="Reset view (0)" disabled={zoom <= MIN_ZOOM + 0.001}
          onClick={reset} className="h-11 w-11 border-t border-white/15 text-[11px] tabular-nums hover:bg-white/10 disabled:opacity-40">
          {zoom.toFixed(1)}×
        </button>
      </div>
    </div>
  );
}

const TILES = hexDisk(SEA).sort((a, b) => a.r - b.r || a.q - b.q);

/** Every terrain tile with its road pieces, back rows first so each row's front edge overlaps
 *  the row behind. District hexes are skipped: the building board brings its own plaza.
 *  Memoized: it only changes between day and night, never on a town tick. */
const Terrain = memo(function Terrain({ night }: { night: boolean }) {
  return (
    <g>
      {TILES.map(({ q, r }) => {
        if (isDistrict(q, r)) return null;
        const { x, y } = hexToPixel(q, r);
        const t = terrainAt(q, r);
        const src = terrainTile(t, night);
        const spokes = ROADS.get(key(q, r));
        const at = tileArt(x, y);
        return (
          <g key={key(q, r)}>
            {src ? <image href={src} {...at} />
              : <polygon points={hexPoints(x, y)} fill={fillFor(t)} stroke="#00000033" strokeWidth={1.5} />}
            {spokes && ["road-hub", ...[...spokes].map((e) => `road-${e.toLowerCase()}`)].map((name) => {
              const o = overlay(name, night);
              return o && <image key={name} href={o} {...at} />;
            })}
          </g>
        );
      })}
    </g>
  );
});

/** City walls and gates, each its own image sorted by depth so benders pass in front and behind. */
const Walls = memo(function Walls({ night }: { night: boolean }) {
  const pieces: { k: string; y: number; srcs: string[] }[] = [];
  for (const g of GATES) {
    const src = overlay(g.board, night);
    if (src) pieces.push({ k: `g-${g.q},${g.r}`, y: hexToPixel(g.q, g.r).y, srcs: [src] });
  }
  for (const [k, edges] of WALLS) {
    const [q, r] = k.split(",").map(Number);
    const srcs = [...edges.map((e) => `wall-${e.toLowerCase()}`), "wall-hub"].map((n) => overlay(n, night)).filter((s): s is string => !!s);
    pieces.push({ k: `w-${k}`, y: hexToPixel(q, r).y, srcs });
  }
  return (
    <>
      {pieces.map(({ k, y, srcs }) => {
        const [q, r] = k.slice(2).split(",").map(Number);
        const p = hexToPixel(q, r);
        return (
          <div key={k} className="pointer-events-none absolute" style={{ ...box(p.x, p.y), zIndex: depth(y) }}>
            {srcs.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" draggable={false} decoding="async" className="absolute inset-0 h-full w-full max-w-none" />
            ))}
          </div>
        );
      })}
    </>
  );
});

/** A district building with its label and a hex-shaped click target. */
const District = memo(function District({ agent, night, done, selected, pressed, onPick }: {
  agent: string; night: boolean; done: number; selected: boolean; pressed: boolean; onPick: (e: React.SyntheticEvent) => void;
}) {
  const d = DISTRICTS[agent];
  const { x, y } = hexToPixel(d.q, d.r);
  const b = box(x, y);
  const a = tileArt(0, 0); // the board around a district at (0, 0)
  return (
    // the box itself ignores the pointer, so benders behind its empty corners stay clickable
    <svg className="pointer-events-none absolute overflow-visible" style={{ left: b.left, top: b.top, zIndex: depth(y) }}
      width={b.width} height={b.height} viewBox={`${a.x} ${a.y} ${a.width} ${a.height}`}>
      <g className="cursor-pointer outline-none" pointerEvents="visiblePainted" role="button" tabIndex={0} aria-label={`${d.label}, home of ${d.name}`}
        aria-pressed={pressed} onClick={onPick} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(e)}>
        <polygon points={hexPoints(0, 0, HEX)} fill="transparent" />
        <DistrictSprite agent={agent} label={d.label} color={d.color} element={d.element}
          done={done} selected={selected} night={night} />
      </g>
    </svg>
  );
});
