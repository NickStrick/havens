"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useMemo } from "react";
import { DISTRICTS } from "@/lib/districts";
import { hexPoints, hexToPixel, HEX } from "@/lib/hex";
import { EDGES, fillFor, key, type Edge } from "@/lib/terrain";
import { TEMPLATES, buildMap, type MapDef } from "@/lib/maps";
import { useLoadMapChoice, useMapChoice } from "@/lib/mapChoice";

/** Choose the landscape around Ellora. The town is the same on every map. */
export default function MapsPage() {
  useLoadMapChoice();
  const { id, ready, choose } = useMapChoice();
  const router = useRouter();
  const maps = useMemo(() => TEMPLATES.map((t) => buildMap(t.id)), []);
  const use = (m: MapDef) => { choose(m.id); router.push("/ellora"); };

  return (
    <main className="min-h-screen bg-[#0d2633] text-[#e8e2d0]">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 bg-[#0a1820] px-4 py-3">
        <h1 className="text-base font-semibold tracking-wide">ELLORA · MAPS</h1>
        <p className="text-sm text-[#a9a28e]">Pick the land around the town. Your districts, benders and history stay the same.</p>
        <Link href="/ellora" className="ml-auto text-sm text-[#cfc8b2] underline-offset-4 hover:underline">← Back to Ellora</Link>
      </header>

      <ul className="mx-auto grid max-w-7xl gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
        {maps.map((m) => {
          const current = ready && m.id === id;
          return (
            <li key={m.id} className={`flex flex-col overflow-hidden rounded-xl border ${current ? "border-[#e6c27a] ring-1 ring-[#e6c27a]/60" : "border-white/10"} bg-[#0a1820]`}>
              <div className="aspect-[4/3] bg-[#3a8ddd]">
                <MiniMap map={m} />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-base font-semibold text-[#f3ead2]">{m.name}</h2>
                  {current && <span className="rounded bg-[#e6c27a]/20 px-1.5 py-0.5 text-[11px] font-semibold text-[#e6c27a]">In use</span>}
                </div>
                <p className="text-sm leading-relaxed text-[#cfc8b2]">{m.blurb}</p>
                <p className="text-sm text-[#e6c27a]">Town: {m.townName.charAt(0).toLowerCase() + m.townName.slice(1)}.</p>
                <dl className="flex flex-wrap gap-1.5 text-xs text-[#cfc8b2]">
                  {[["town hexes", m.plan.region.size], ["land tiles", m.stats.land], ["mountains", m.stats.mountains], ["lakes", m.stats.lakes], ["islets", m.stats.islets]].map(([label, n]) => (
                    <div key={label} className="rounded-full border border-white/15 px-2 py-0.5">
                      <dt className="sr-only">{label}</dt><dd><span className="tabular-nums text-[#f3ead2]">{n}</span> {label}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" onClick={() => use(m)} disabled={current}
                  className="mt-auto min-h-11 rounded-md bg-[#e6c27a] px-4 text-sm font-semibold text-black hover:brightness-110 disabled:cursor-default disabled:bg-white/10 disabled:text-[#a9a28e]">
                  {current ? "Current map" : "Use this map"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-[#8f8977]">
        Previews use flat colors; the town uses the Claude Design tiles. The choice is saved in this browser.
      </p>
    </main>
  );
}

/** A flat-color preview of a map: terrain, roads, the wall and the districts. */
const MiniMap = memo(function MiniMap({ map }: { map: MapDef }) {
  const b = map.bounds;
  const roads: [number, number, number, number][] = [];
  for (const [k, spokes] of map.roads) {
    const [q, r] = k.split(",").map(Number), a = hexToPixel(q, r);
    for (const e of spokes as Set<Edge>) {
      const [dq, dr] = EDGES[e], c = hexToPixel(q + dq, r + dr);
      roads.push([a.x, a.y, (a.x + c.x) / 2, (a.y + c.y) / 2]);
    }
  }
  return (
    <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} className="h-full w-full" role="img"
      aria-label={`Preview of ${map.name}: ${map.stats.land} land tiles, ${map.stats.mountains} mountains, ${map.stats.lakes} lakes`}>
      {map.tiles.map(({ q, r, t }) => {
        const p = hexToPixel(q, r);
        const water = t === "ocean" || t.startsWith("coast");
        return <polygon key={key(q, r)} points={hexPoints(p.x, p.y, HEX + 0.5)} fill={water ? "#3a8ddd" : fillFor(t)} stroke={water ? "none" : "#00000018"} strokeWidth={2} />;
      })}
      {roads.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f3e2b8" strokeWidth={9} strokeLinecap="round" />)}
      {[...map.plan.wall.keys(), ...map.plan.gates.map((g) => key(g.q, g.r))].map((k) => {
        const [q, r] = k.split(",").map(Number), p = hexToPixel(q, r);
        return <circle key={k} cx={p.x} cy={p.y} r={HEX * 0.42} fill="#6d5a45" />;
      })}
      {Object.values(map.plan.amenities).map((at, i) => {
        const p = hexToPixel(at.q, at.r);
        return <circle key={`a${i}`} cx={p.x} cy={p.y} r={HEX * 0.45} fill="#cdb68a" stroke="#6d5a45" strokeWidth={5} />;
      })}
      {Object.entries(DISTRICTS).map(([k, d]) => {
        const p = hexToPixel(map.plan.districts[k].q, map.plan.districts[k].r);
        return <circle key={k} cx={p.x} cy={p.y} r={HEX * 0.6} fill={d.color} stroke="#fff" strokeWidth={6} />;
      })}
    </svg>
  );
});
