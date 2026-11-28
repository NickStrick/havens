"use client";
import { useMemo, useState } from "react";
import { CREW } from "@/lib/districts";
import { useForge, type ForgeEvent } from "@/lib/forge";
import { group, type Item, type Run } from "@/lib/feed";
import type { Pick } from "./Ellora";

// The town's full event history, grouped into runs: one card per task with its steps inside,
// plus single events that belong to no run (a job held by the budget cap).

type Show = "all" | "running" | "done" | "failed" | "held";

const SHOWS: [Show, string][] = [["all", "All"], ["running", "Running"], ["done", "Done"], ["failed", "Failed"], ["held", "Held"]];
const PAGE = 40;

const first = (k: string) => CREW[k]?.name.split(" ")[0] ?? k;
const clock = (ts: number) => new Date(ts * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const money = (c: number | null) => (c != null ? `$${c.toFixed(c < 0.1 ? 3 : 2)}` : null);
function span(s: number) {
  if (s < 60) return `${Math.max(1, Math.round(s))}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
  return `${Math.floor(s / 3600)}h ${Math.round((s % 3600) / 60)}m`;
}
function dayLabel(ts: number) {
  const d = new Date(ts * 1000), today = new Date();
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((start(today) - start(d)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}

const keep = (it: Item, who: string | null, show: Show) => {
  const agent = it.kind === "run" ? it.run.agent : it.e.agent;
  if (who && agent !== who) return false;
  if (show === "all") return true;
  if (show === "held") return it.kind === "event" && it.e.type === "held";
  return it.kind === "run" && (it.run.outcome === show || (show === "failed" && it.run.outcome === "other"));
};

export function Feed({ onSelect }: { onSelect: (p: Pick) => void }) {
  const events = useForge((s) => s.events);
  const [who, setWho] = useState<string | null>(null);
  const [show, setShow] = useState<Show>("all");
  const [limit, setLimit] = useState(PAGE);
  const [openRuns, setOpenRuns] = useState<Set<string>>(new Set());

  const items = useMemo(() => group(events), [events]);
  const shown = useMemo(() => items.filter((it) => keep(it, who, show)), [items, who, show]);
  const runs = shown.filter((it): it is Extract<Item, { kind: "run" }> => it.kind === "run").map((it) => it.run);
  const spent = runs.reduce((s, r) => s + (r.cost ?? 0), 0);
  const toggle = (id: string) => setOpenRuns((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const page = shown.slice(0, limit).map((it, i, all) => {
    const day = dayLabel(it.ts);
    return { it, header: i === 0 || dayLabel(all[i - 1].ts) !== day ? day : null };
  });
  return (
    <div className="space-y-3">
      {/* filters */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by bender">
          <Chip on={who === null} onClick={() => { setWho(null); setLimit(PAGE); }}>Everyone</Chip>
          {Object.entries(CREW).map(([k, d]) => (
            <Chip key={k} on={who === k} onClick={() => { setWho(who === k ? null : k); setLimit(PAGE); }}>
              <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: d.color }} aria-hidden />{first(k)}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by outcome">
          {SHOWS.map(([v, label]) => (
            <Chip key={v} on={show === v} onClick={() => { setShow(v); setLimit(PAGE); }}>{label}</Chip>
          ))}
        </div>
        <p className="text-xs text-[#8f8977]">
          {runs.length} task{runs.length === 1 ? "" : "s"}{spent > 0 ? ` · ${money(spent)} spent` : ""} · last {events.length} events kept
        </p>
      </div>

      {shown.length === 0 && <p className="text-xs text-[#8f8977]">{events.length ? "Nothing matches these filters." : "No events yet. Runs show up here as they happen."}</p>}

      <ol className="space-y-1.5" aria-live="polite">
        {page.map(({ it, header }) => {
          return (
            <li key={it.kind === "run" ? it.run.id : `h-${it.e.ts}-${it.e.agent}`}>
              {header && <h4 className="mb-1.5 mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#a9a28e] first:mt-0">{header}</h4>}
              {it.kind === "run"
                ? <RunCard run={it.run} open={openRuns.has(it.run.id)} onToggle={() => toggle(it.run.id)} onSelect={onSelect} />
                : <LooseRow e={it.e} onSelect={onSelect} />}
            </li>
          );
        })}
      </ol>

      {shown.length > limit && (
        <button onClick={() => setLimit((l) => l + PAGE)}
          className="w-full rounded-md border border-white/10 py-2 text-xs text-[#cfc8b2] hover:bg-white/5">
          Show {Math.min(PAGE, shown.length - limit)} more ({shown.length - limit} left)
        </button>
      )}
    </div>
  );
}

const OUTCOME = {
  running: { mark: "●", color: "#3987e5", label: "Running" },
  done: { mark: "✓", color: "#7fd67f", label: "Done" },
  failed: { mark: "✕", color: "#ff8080", label: "Failed" },
  other: { mark: "!", color: "#eda100", label: "Ended" },
};

function RunCard({ run, open, onToggle, onSelect }: { run: Run; open: boolean; onToggle: () => void; onSelect: (p: Pick) => void }) {
  const o = OUTCOME[run.outcome], d = CREW[run.agent];
  const tools = run.steps.filter((s) => s.type === "tool").length;
  return (
    <div className={`rounded-md border text-xs ${run.outcome === "failed" ? "border-[#d03b3b]/40" : "border-white/10"} bg-white/[0.02]`}>
      <button onClick={onToggle} aria-expanded={open} className="grid w-full grid-cols-[auto_1fr_auto] items-start gap-2 p-2 text-left hover:bg-white/5">
        <span className={`mt-0.5 font-bold ${run.outcome === "running" ? "sel-pulse" : ""}`} style={{ color: o.color }} aria-label={o.label}>{o.mark}</span>
        <span className="min-w-0">
          <span className="block">
            <span className="font-semibold" style={{ color: d?.color }}>{first(run.agent)}</span>{" "}
            <span className="text-[#f3ead2]">{run.task}</span>
          </span>
          <span className="block text-[#8f8977]">
            {o.label}
            {run.end ? ` in ${span(run.end - run.start)}` : ` since ${clock(run.start)}`}
            {run.steps.length > 0 && ` · ${tools} tool call${tools === 1 ? "" : "s"}`}
            {money(run.cost) && ` · ${money(run.cost)}`}
          </span>
          {run.endDetail && <span className="mt-0.5 block wrap-break-word text-[#ff9b9b]">{run.endDetail}</span>}
        </span>
        <span className="text-[#8f8977] tabular-nums">{clock(run.end ?? run.start).slice(0, 5)}</span>
      </button>

      {open && (
        <div className="space-y-1 border-t border-white/10 px-2 py-2">
          <Step ts={run.start} label="started" text={run.task} />
          {run.steps.map((s, i) => <Step key={`${s.ts}-${i}`} ts={s.ts} label={s.type} text={s.detail} dim={s.type === "thinking"} />)}
          {run.end && <Step ts={run.end} label={run.outcome === "done" ? "done" : "failed"} text={run.endDetail ?? run.task} />}
          <button onClick={() => onSelect({ key: run.agent, kind: "bender" })}
            className="mt-1 text-[#e6c27a] hover:underline">Show {first(run.agent)} on the map</button>
        </div>
      )}
    </div>
  );
}

function Step({ ts, label, text, dim }: { ts: number; label: string; text: string; dim?: boolean }) {
  return (
    <div className="grid grid-cols-[4rem_3.75rem_1fr] gap-1.5">
      <span className="text-[#8f8977] tabular-nums">{clock(ts)}</span>
      <span className="text-[#a9a28e]">{label}</span>
      <span className={`wrap-break-word ${dim ? "italic text-[#a9a28e]" : "text-[#e8e2d0]"}`}>{text}</span>
    </div>
  );
}

function LooseRow({ e, onSelect }: { e: ForgeEvent; onSelect: (p: Pick) => void }) {
  const held = e.type === "held";
  return (
    <div className={`grid grid-cols-[auto_1fr_auto] items-start gap-2 rounded-md border p-2 text-xs ${held ? "border-[#eda100]/30 bg-[#eda100]/5" : "border-white/10 bg-white/[0.02]"}`}>
      <span className={`mt-0.5 font-bold ${held ? "text-[#eda100]" : "text-[#cfc8b2]"}`} aria-label={held ? "Held" : "Chat"}>{held ? "‖" : "💬"}</span>
      <span className="min-w-0">
        <button onClick={() => onSelect({ key: e.agent, kind: "bender" })} className="font-semibold hover:underline"
          style={{ color: CREW[e.agent]?.color }}>{first(e.agent)}</button>{" "}
        <span className="text-[#f3ead2]">{held ? "held" : "chat"}</span>
        <span className="block wrap-break-word text-[#cfc8b2]">{e.detail}{e.cost != null ? ` · $${e.cost.toFixed(3)}` : ""}</span>
      </span>
      <span className="text-[#8f8977] tabular-nums">{clock(e.ts).slice(0, 5)}</span>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`flex min-h-7 items-center rounded-full border px-2.5 text-xs ${
        on ? "border-[#e6c27a] bg-[#e6c27a]/15 text-[#f3ead2]" : "border-white/15 text-[#cfc8b2] hover:bg-white/5"}`}>
      {children}
    </button>
  );
}
