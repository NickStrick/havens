"use client";
import { memo, useEffect, useRef } from "react";
import { CREW, DISTRICTS, PLACES, PLACE_COLOR } from "@/lib/districts";
import { hexPoints, hexToPixel, tileArt, HEX } from "@/lib/hex";
import { fillFor, key } from "@/lib/terrain";
import type { TownPlan } from "@/lib/town";
import type { MapDef } from "@/lib/maps";
import { skyTint, type TownState } from "@/lib/ellora";
import type { Actor } from "@/lib/life";
import { benderSources, nightSources, overlay, terrainTile, placeTier, type Phase } from "@/lib/sprites";
import { MIN_ZOOM, maxZoom, useCamera, type Box } from "@/lib/camera";
import { DistrictSprite, LABEL_DY } from "./DistrictSprite";
import { BenderActor } from "./BenderActor";
import { WildAnimal } from "./Wildlife";
import { useWildlife } from "@/lib/wildlife";

export type Pick = { key: string; kind: "bender" | "district" } | null;

// Depth: lower on screen draws on top. CSS z-index needs integers, so offset map y.
const depth = (y: number) => 5000 + Math.round(y);
/** A board's box in world pixels (the world element's origin is the map's top-left corner). */
const box = (base: Box, x: number, y: number) => { const a = tileArt(x, y); return { left: a.x - base.x, top: a.y - base.y, width: a.width, height: a.height }; };

export default function Ellora({ map, selected, onSelect, now, doneCounts, states, actors }: {
  map: MapDef; selected: Pick; onSelect: (p: Pick) => void; now: number | null;
  doneCounts: Record<string, number>; states: Record<string, TownState>; actors: Record<string, Actor>;
}) {
  const base = map.bounds;
  const tint = skyTint(now);
  const night = tint.label === "Night";
  const phase: Phase = night ? "night" : tint.label === "Dawn" ? "dawn" : tint.label === "Dusk" ? "dusk" : "day";
  // town places grow with the whole brigade
  const placeLevel = placeTier(Object.values(doneCounts).reduce((a, n) => a + n, 0));
  const container = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const { zoom, zoomBy, reset, overview, bind, onKeyDown } = useCamera(container, world, map.bounds, map.town);
  const most = maxZoom(base);
  const animals = useWildlife(map, phase);

  // Decode every bender image right away, and keep them referenced so the browser keeps them.
  useEffect(() => {
    const keep = benderSources().map((src) => { const i = new Image(); i.src = src; i.decode().catch(() => {}); return i; });
    return () => { keep.length = 0; };
  }, []);

  // Decode the wall and gate art up front: a wall is many copies of a few images, and a
  // half-decoded wall shows as loose segments.
  useEffect(() => {
    const names = ["wall-hub", "wall-e", "wall-ne", "wall-nw", "wall-w", "wall-sw", "wall-se", "gate-ew", "gate-nwse", "gate-nesw"];
    const keep = names.map((n) => overlay(n, night)).filter((x): x is string => !!x)
      .map((src) => { const i = new Image(); i.src = src; i.decode().catch(() => {}); return i; });
    return () => { keep.length = 0; };
  }, [night]);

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
      role="application" aria-label={`Ellora on the ${map.name} map. Plus and minus zoom, arrow keys pan, 0 shows the town, 9 the whole map.`}
      className={`relative h-full w-full touch-none select-none overflow-hidden outline-none ${zoom > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={{ background: night ? "#1544c8" : "#3a8ddd" /* the ocean tile's own blue */, transition: "background 1s" }}>

      {/* the world: everything in map units, moved and scaled by the camera */}
      <div ref={world} className="absolute left-0 top-0 origin-top-left" style={{ width: base.w, height: base.h }}>
        <svg width={base.w} height={base.h} viewBox={`${base.x} ${base.y} ${base.w} ${base.h}`}
          className="absolute left-0 top-0 overflow-visible" role="img" aria-label={`Ellora: a walled town with one district per bender, in ${map.name}`}>
          <Terrain night={night} map={map} />
          {selected?.kind === "district" && (map.plan.districts[selected.key] ?? map.plan.amenities[selected.key]) && (() => {
            const at = map.plan.districts[selected.key] ?? map.plan.amenities[selected.key];
            const p = hexToPixel(at.q, at.r);
            return <polygon points={hexPoints(p.x, p.y, HEX - 3)} fill="none" stroke="#fff" strokeWidth={3} className="sel-pulse" />;
          })()}
        </svg>

        <Walls night={night} base={base} plan={map.plan} />
        {Object.entries(DISTRICTS).map(([k]) => (
          <District key={k} agent={k} at={map.plan.districts[k]} base={base} phase={phase} done={doneCounts[k] ?? 0}
            pressed={selected?.kind === "district" && sel === k} onPick={choose({ key: k, kind: "district" })} />
        ))}
        {Object.entries(map.plan.amenities).map(([k, at]) => (
          <District key={k} agent={k} at={at} base={base} phase={phase} done={0} tier={placeLevel}
            pressed={selected?.kind === "district" && sel === k} onPick={choose({ key: k, kind: "district" })} />
        ))}
        {animals.map((a) => <WildAnimal key={a.id} a={a} ox={base.x} oy={base.y} z={depth(a.y)} />)}
        <Labels base={base} plan={map.plan} selected={selected?.kind === "district" ? selected.key : null} />
        {Object.entries(actors).map(([k, a]) => (
          <BenderActor key={k} agent={k} actor={a} ox={base.x} oy={base.y} element={CREW[k].element} color={CREW[k].color}
            state={states[k]} selected={selected?.kind === "bender" && sel === k} z={depth(a.y)}
            onClick={choose({ key: k, kind: "bender" })} title={`${CREW[k].name}: ${a.label}`} />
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
        <button type="button" aria-label="Zoom in" title="Zoom in (+)" disabled={zoom >= most - 0.01}
          onClick={() => zoomBy(1.4)} className="h-11 w-11 text-xl hover:bg-white/10 disabled:opacity-40">+</button>
        <button type="button" aria-label="Zoom out" title="Zoom out (-)" disabled={zoom <= MIN_ZOOM}
          onClick={() => zoomBy(1 / 1.4)} className="h-11 w-11 border-t border-white/15 text-xl hover:bg-white/10 disabled:opacity-40">−</button>
        <button type="button" aria-label="Show the town" title="Show the town (0)"
          onClick={reset} className="h-11 w-11 border-t border-white/15 text-base hover:bg-white/10">⌂</button>
        <button type="button" aria-label="Show the whole map" title="Whole map (9)" disabled={zoom <= MIN_ZOOM + 0.001}
          onClick={overview} className="h-11 w-11 border-t border-white/15 text-base hover:bg-white/10 disabled:opacity-40">⤢</button>
      </div>
    </div>
  );
}

/** Every terrain tile with its road pieces, back rows first so each row's front edge overlaps
 *  the row behind. District hexes are skipped: the building board brings its own plaza.
 *  Memoized: it only changes with the map or between day and night, never on a town tick. */
const Terrain = memo(function Terrain({ night, map }: { night: boolean; map: MapDef }) {
  return (
    <g>
      {map.tiles.map(({ q, r, t }) => {
        if (map.plan.districtAt.has(key(q, r))) return null;
        const { x, y } = hexToPixel(q, r);
        const src = terrainTile(t, night);
        const spokes = map.roads.get(key(q, r));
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
const Walls = memo(function Walls({ night, base, plan }: { night: boolean; base: Box; plan: TownPlan }) {
  const pieces: { k: string; y: number; srcs: string[] }[] = [];
  for (const g of plan.gates) {
    const src = overlay(g.board, night);
    if (src) pieces.push({ k: `g-${g.q},${g.r}`, y: hexToPixel(g.q, g.r).y, srcs: [src] });
  }
  for (const [k, edges] of plan.wall) {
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
          <div key={k} className="pointer-events-none absolute" style={{ ...box(base, p.x, p.y), zIndex: depth(y) }}>
            {srcs.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" draggable={false} decoding="sync" className="absolute inset-0 h-full w-full max-w-none" />
            ))}
          </div>
        );
      })}
    </>
  );
});

/** District names in one layer above every building, so a building in a lower row never
 *  covers the name of the one behind it. Benders still walk in front. */
const Labels = memo(function Labels({ selected, base, plan }: { selected: string | null; base: Box; plan: TownPlan }) {
  return (
    <svg width={base.w} height={base.h} viewBox={`${base.x} ${base.y} ${base.w} ${base.h}`}
      className="pointer-events-none absolute left-0 top-0" style={{ zIndex: depth(base.y + base.h) }} aria-hidden>
      {Object.entries(DISTRICTS).map(([k, d]) => {
        const { x, y } = hexToPixel(plan.districts[k].q, plan.districts[k].r);
        return (
          <text key={k} x={x} y={y + LABEL_DY} textAnchor="middle" fontSize={12} fontWeight={600} fill="#fff"
            stroke="#000" strokeWidth={3} paintOrder="stroke" style={{ textDecoration: selected === k ? "underline" : undefined }}>
            {d.label}
          </text>
        );
      })}
      {Object.entries(plan.amenities).map(([k, at]) => {
        const { x, y } = hexToPixel(at.q, at.r);
        return (
          <text key={k} x={x} y={y + LABEL_DY} textAnchor="middle" fontSize={11} fontWeight={600} fill="#f3ead2"
            stroke="#000" strokeWidth={3} paintOrder="stroke" style={{ textDecoration: selected === k ? "underline" : undefined }}>
            {PLACES[k]?.label ?? k}
          </text>
        );
      })}
    </svg>
  );
});

/** A district building (a bender's home or a town place) with a hex-shaped click target. */
const District = memo(function District({ agent, at, base, phase, done, tier, pressed, onPick }: {
  agent: string; at: { q: number; r: number }; base: Box; phase: Phase; done: number; tier?: number; pressed: boolean; onPick: (e: React.SyntheticEvent) => void;
}) {
  const d = DISTRICTS[agent] ?? { label: PLACES[agent]?.label ?? agent, name: "", color: PLACE_COLOR, element: "none" };
  const { x, y } = hexToPixel(at.q, at.r);
  const b = box(base, x, y);
  const a = tileArt(0, 0); // the board around a district at (0, 0)
  return (
    // the box itself ignores the pointer, so benders behind its empty corners stay clickable
    <svg className="pointer-events-none absolute overflow-visible" style={{ left: b.left, top: b.top, zIndex: depth(y) }}
      width={b.width} height={b.height} viewBox={`${a.x} ${a.y} ${a.width} ${a.height}`}>
      <g className="cursor-pointer outline-none" pointerEvents="visiblePainted" role="button" tabIndex={0} aria-label={d.name ? `${d.label}, home of ${d.name}` : `${d.label}, a town place`}
        aria-pressed={pressed} onClick={onPick} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(e)}>
        <polygon points={hexPoints(0, 0, HEX)} fill="transparent" />
        <DistrictSprite agent={agent} color={d.color} element={d.element}
          done={done} tier={tier} phase={phase} />
      </g>
    </svg>
  );
});
