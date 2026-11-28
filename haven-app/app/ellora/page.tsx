"use client";
import { useEffect, useMemo, useState } from "react";
import Ellora, { type Pick } from "@/components/ellora/Ellora";
import { Hud } from "@/components/ellora/Hud";
import { SidePanel, type Tab } from "@/components/ellora/SidePanel";
import { forgeGet, useForge } from "@/lib/forge";
import { CREW } from "@/lib/districts";
import { skyTint, townState, useNow } from "@/lib/ellora";
import { startDemo } from "@/lib/demo";
import { useTownLife } from "@/lib/life";
import { useChat } from "@/lib/chat";
import { buildMap } from "@/lib/maps";
import { useLoadMapChoice, useMapChoice } from "@/lib/mapChoice";

type Sky = "auto" | "day" | "night";
const SKY_KEY = "ellora.sky";

/** The time the town acts out: the real clock, or noon / late night when the view is pinned. */
function viewTime(now: number | null, sky: Sky) {
  if (now === null || sky === "auto") return now;
  const d = new Date(now);
  d.setHours(sky === "day" ? 12 : 23, sky === "day" ? 0 : 30, 0, 0);
  return d.getTime();
}

export default function ElloraPage() {
  const [selected, setSelected] = useState<Pick>(null);
  const [tab, setTab] = useState<Tab>("benders");
  const [sky, setSky] = useState<Sky>("auto");
  const [demo, setDemo] = useState(false);
  const [serverDone, setServerDone] = useState<Record<string, number>>({});
  const now = useNow(30_000);
  const events = useForge((s) => s.events);
  const lastDone = events.find((e) => e.type === "done")?.ts;

  // ?demo=1 plays simulated events into the local store. Nothing reaches the forge.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("demo")) {
      startDemo();
      setDemo(true); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, []);

  // remember the day/night choice on this browser
  useEffect(() => {
    try {
      const v = localStorage.getItem(SKY_KEY);
      if (v === "day" || v === "night") setSky(v); // eslint-disable-line react-hooks/set-state-in-effect
    } catch { /* storage blocked: stay on auto */ }
  }, []);
  const chooseSky = (v: Sky) => {
    setSky(v);
    try { localStorage.setItem(SKY_KEY, v); } catch { /* not saved, still applied */ }
  };
  const viewNow = viewTime(now, sky);

  // picking on the map opens the matching tab
  const select = (p: Pick) => {
    setSelected(p);
    if (p) setTab(p.kind === "bender" ? "benders" : "districts");
  };

  // all-time finished tasks per bender, so buildings keep their height across reloads
  useEffect(() => {
    forgeGet<{ done?: Record<string, number> }>("/costs").then((c) => setServerDone(c.done ?? {})).catch(() => {});
  }, [lastDone]);

  const states = useMemo(
    () => Object.fromEntries(Object.keys(CREW).map((k) => [k, townState(k, events, now)])),
    [events, now],
  );
  const doneCounts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const k of Object.keys(CREW))
      out[k] = Math.max(serverDone[k] ?? 0, events.filter((e) => e.agent === k && e.type === "done").length);
    return out;
  }, [serverDone, events]);
  const chatting = useChat((s) => s.open);
  useLoadMapChoice();
  const { id: mapId, ready: mapReady } = useMapChoice();
  const map = useMemo(() => buildMap(mapId), [mapId]);
  const actors = useTownLife(states, viewNow, chatting, map.plan);
  const working = Object.values(states).filter((s) => s === "working").length;
  const ticker = events.slice(0, 4);

  return (
    <main className="flex min-h-screen flex-col bg-[#0d2633]">
      <Hud now={now} demo={demo} working={working} mapName={map.name} />
      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="relative min-h-[60vh]">
          <div className="absolute inset-0">
            {mapReady && <Ellora key={map.id} map={map} selected={selected} onSelect={select} now={viewNow} doneCounts={doneCounts}
              states={states} actors={actors} />}
          </div>
          {/* day / night view */}
          <div role="radiogroup" aria-label="Time of day shown on the map"
            className="absolute left-3 top-3 flex overflow-hidden rounded-md border border-white/15 bg-black/55 text-xs text-[#e8e2d0] shadow">
            {([["auto", `Auto${sky === "auto" && skyTint(now).label ? ` · ${skyTint(now).label}` : ""}`], ["day", "☀ Day"], ["night", "☾ Night"]] as [Sky, string][]).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={sky === v} onClick={() => chooseSky(v)}
                className={`min-h-11 px-3 ${sky === v ? "bg-white/20 font-semibold text-white" : "hover:bg-white/10"}`}>
                {label}
              </button>
            ))}
          </div>
          {/* event ticker */}
          <button type="button" onClick={() => setTab("feed")} title="Open the full feed" aria-label="Recent events. Open the full feed."
            className="absolute bottom-2 left-2 space-y-0.5 text-left text-xs text-[#e8e2d0] hover:brightness-125">
            {ticker.map((e, i) => (
              <span key={`${e.ts}-${i}`} className="block w-fit rounded bg-black/55 px-2 py-0.5" style={{ opacity: 1 - i * 0.2 }}>
                <span style={{ color: CREW[e.agent]?.color }}>●</span>{" "}
                {CREW[e.agent]?.name.split(" ")[0] ?? e.agent} · {e.type} · {e.detail.slice(0, 48)}
              </span>
            ))}
            {ticker.length > 0 && <span className="block w-fit rounded bg-black/55 px-2 py-0.5 text-[#e6c27a]">Full feed →</span>}
          </button>
        </div>
        <div className="border-t border-white/10 bg-[#0a1820] lg:border-l lg:border-t-0">
          <SidePanel plan={map.plan} tab={tab} onTab={setTab} selected={selected} onSelect={select}
            states={states} doneCounts={doneCounts} actors={actors} />
        </div>
      </div>
    </main>
  );
}
