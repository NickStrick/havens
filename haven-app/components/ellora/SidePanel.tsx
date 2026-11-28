"use client";
import { ABOUT, CREW, DISTRICTS, PLACES, PLACE_COLOR } from "@/lib/districts";
import { LOOSE_EVENTS, useForge, type ForgeEvent } from "@/lib/forge";
import { useBudget } from "@/lib/budget";
import type { TownState } from "@/lib/ellora";
import type { Actor } from "@/lib/life";
import { pixelToHex } from "@/lib/hex";
import { TERRAIN_NAME, key } from "@/lib/terrain";
import type { TownPlan } from "@/lib/town";
import { portrait, tierFor } from "@/lib/sprites";
import type { Pick } from "./Ellora";
import { Feed } from "./Feed";
import PERSONALITY from "@/lib/personalities.json";
import { openRelay } from "@/lib/inbox";
import { openChat } from "@/lib/chat";

type Persona = { type: string; archetype: string; traits: string[]; philosophy: string; voice: string };
const PERSONAS = PERSONALITY as Record<string, Persona>;

export type Tab = "benders" | "districts" | "feed";

const STATE_LABEL: Record<TownState, string> = {
  failed: "Task failed", working: "Working", done: "Just finished", review: "Waiting on you", asleep: "Asleep (3+ days quiet)", idle: "Idle",
};
const STATE_DOT: Record<TownState, string> = {
  failed: "#d03b3b", working: "#3987e5", done: "#0ca30c", review: "#eda100", asleep: "#6b6a64", idle: "#898781",
};
const time = (ts: number) => new Date(ts * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const first = (name: string) => name.split(" ")[0];

/** Where a bender is standing, in words. */
function placeOf(a: Actor | undefined, plan: TownPlan): { district: string | null; text: string } {
  if (!a) return { district: null, text: "…" };
  const { q, r } = pixelToHex(a.x, a.y);
  const d = plan.districtAt.get(key(q, r));
  if (d) return { district: d, text: DISTRICTS[d]?.label ?? PLACES[d]?.label ?? d };
  const gate = plan.gates.find((g) => g.q === q && g.r === r);
  if (gate) return { district: null, text: `the ${gate.name}` };
  const t = plan.tiles.get(key(q, r));
  return { district: null, text: (t && TERRAIN_NAME[t]) ?? "town" };
}

/** A bender's tasks from the event stream: what they're on now, and what they finished. */
function tasksOf(events: ForgeEvent[], agent: string) {
  const mine = events.filter((e) => e.agent === agent && !LOOSE_EVENTS.has(e.type));
  const lastEnd = mine.findIndex((e) => e.type === "done" || e.type === "failed");
  const startIdx = mine.findIndex((e) => e.type === "started");
  const current = startIdx !== -1 && (lastEnd === -1 || startIdx < lastEnd) ? mine[startIdx] : null;
  const step = current ? mine.slice(0, startIdx).find((e) => e.type === "tool" || e.type === "thinking") : undefined;
  const finished = mine.filter((e) => e.type === "done" || e.type === "failed").slice(0, 6);
  return { current, step, finished };
}

/** The town's side panel: the Benders Brigade, the Districts, and the Feed. Read-only. */
export function SidePanel({ tab, onTab, selected, onSelect, states, doneCounts, actors, plan }: {
  tab: Tab; onTab: (t: Tab) => void; selected: Pick; onSelect: (p: Pick) => void;
  states: Record<string, TownState>; doneCounts: Record<string, number>; actors: Record<string, Actor>; plan: TownPlan;
}) {
  const tabs: [Tab, string][] = [["benders", "Benders Brigade"], ["districts", "Districts"], ["feed", "Feed"]];
  return (
    <aside className="flex h-full flex-col text-sm text-[#e8e2d0]">
      <div role="tablist" aria-label="Side panel" className="flex border-b border-white/10">
        {tabs.map(([t, label]) => (
          <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`}
            onClick={() => onTab(t)}
            className={`flex-1 px-3 py-3 text-xs font-semibold uppercase tracking-wider ${
              tab === t ? "border-b-2 border-[#e6c27a] text-[#f3ead2]" : "border-b-2 border-transparent text-[#a9a28e] hover:text-[#e8e2d0]"}`}>
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="flex-1 space-y-2 overflow-y-auto p-3">
        {tab === "feed" ? <Feed onSelect={onSelect} />
          : tab === "benders"
          ? <Brigade plan={plan} selected={selected?.kind === "bender" ? selected.key : null} onSelect={onSelect}
              states={states} doneCounts={doneCounts} actors={actors} />
          : <Districts plan={plan} selected={selected?.kind === "district" ? selected.key : null} onSelect={onSelect}
              states={states} doneCounts={doneCounts} actors={actors} />}
      </div>
    </aside>
  );
}

function Brigade({ selected, onSelect, states, doneCounts, actors, plan }: {
  selected: string | null; onSelect: (p: Pick) => void;
  states: Record<string, TownState>; doneCounts: Record<string, number>; actors: Record<string, Actor>; plan: TownPlan;
}) {
  const benders = useForge((s) => s.benders);
  const events = useForge((s) => s.events);
  const { jobs } = useBudget();

  return (
    <>
      {Object.entries(CREW).map(([k, d]) => {
        const b = benders[k], st = states[k] ?? "idle", open = selected === k;
        const { current, step, finished } = tasksOf(events, k);
        const where = placeOf(actors[k], plan);
        return (
          <section key={k} className={`rounded-lg border ${open ? "border-white/25 bg-white/[0.06]" : "border-white/10 bg-white/[0.02]"}`}>
            <button onClick={() => onSelect(open ? null : { key: k, kind: "bender" })} aria-expanded={open}
              className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-white/5">
              {portrait(k) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={portrait(k)!} alt="" className="h-10 w-10 shrink-0 rounded-md border-2 object-cover" style={{ borderColor: d.color }} />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border-2 text-sm font-bold"
                  style={{ borderColor: d.color, background: `${d.color}33` }} aria-hidden>{d.name[0]}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{b?.name ?? d.name}</span>
                <span className="block truncate text-xs text-[#a9a28e]">
                  {b?.role ?? d.role} · {actors[k]?.label ?? "…"}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs text-[#cfc8b2]">
                <span className={`inline-block h-2 w-2 rounded-full ${st === "working" ? "sel-pulse" : ""}`} style={{ background: STATE_DOT[st] }} />
                {STATE_LABEL[st]}
              </span>
            </button>

            {open && (
              <div className="space-y-3 border-t border-white/10 p-3 text-xs">
                {PERSONAS[k] && <PersonaCard p={PERSONAS[k]} color={d.color} />}
                {k === "aide" && (
                  <div className="grid gap-2">
                  <button type="button" onClick={openChat}
                    className="min-h-11 w-full rounded-md bg-[#e6c27a] px-3 font-semibold text-black hover:brightness-110">
                    Chat with Sahrin
                  </button>
                  <button type="button" onClick={openRelay}
                    className="min-h-11 w-full rounded-md border border-[#e6c27a]/50 bg-[#e6c27a]/10 px-3 font-semibold text-[#f3ead2] hover:bg-[#e6c27a]/20">
                    Tell Sahrin something for the team
                  </button>
                  </div>
                )}
                <div>
                  <h4 className="mb-1 font-semibold uppercase tracking-wider text-[#a9a28e]">Current task</h4>
                  {current ? (
                    <div className="rounded-md bg-[#3987e5]/15 p-2">
                      <div className="text-[#f3ead2]">{current.detail}</div>
                      {step && <div className="mt-1 truncate text-[#a9a28e]" title={step.detail}>{step.type}: {step.detail}</div>}
                      <div className="mt-1 text-[#8f8977]">started {time(current.ts)}</div>
                    </div>
                  ) : <p className="text-[#8f8977]">No task running. {first(d.name)} is {actors[k]?.label ?? "around town"}.</p>}
                </div>

                <div>
                  <h4 className="mb-1 font-semibold uppercase tracking-wider text-[#a9a28e]">Recent tasks</h4>
                  {finished.length === 0 ? <p className="text-[#8f8977]">None yet.</p> : (
                    <ol className="space-y-1">
                      {finished.map((e, i) => (
                        <li key={`${e.ts}-${i}`} className="grid grid-cols-[auto_1fr_auto] items-baseline gap-2">
                          <span className={e.type === "failed" ? "text-[#ff8080]" : "text-[#7fd67f]"} aria-label={e.type}>
                            {e.type === "failed" ? "✕" : "✓"}
                          </span>
                          <span className="truncate" title={e.detail}>{e.detail}</span>
                          <span className="text-[#8f8977]">{time(e.ts)}{e.cost != null ? ` · $${e.cost.toFixed(2)}` : ""}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="text-[#a9a28e]">Element</dt><dd className="capitalize">{d.element === "all" ? "All seven" : d.element}</dd>
                  <dt className="text-[#a9a28e]">Now at</dt><dd>{where.text}</dd>
                  <dt className="text-[#a9a28e]">Tasks finished</dt><dd>{doneCounts[k] ?? 0}</dd>
                  <dt className="text-[#a9a28e]">Model</dt><dd>{b?.model?.replace("claude-", "") ?? "–"}</dd>
                  <dt className="text-[#a9a28e]">Writes to</dt><dd className="wrap-break-word">{b?.writes?.join(", ") || "–"}</dd>
                </dl>

                {jobs.some((j) => j.agent === k) && (
                  <div>
                    <h4 className="mb-1 font-semibold uppercase tracking-wider text-[#a9a28e]">Shifts</h4>
                    <ul className="space-y-0.5">
                      {jobs.filter((j) => j.agent === k).map((j) => (
                        <li key={j.job} className={j.enabled ? "" : "opacity-50"}>
                          {j.label} · {j.when} · {j.enabled ? j.model.replace("claude-", "") : "off"}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

function Districts({ selected, onSelect, states, doneCounts, actors, plan }: {
  selected: string | null; onSelect: (p: Pick) => void;
  states: Record<string, TownState>; doneCounts: Record<string, number>; actors: Record<string, Actor>; plan: TownPlan;
}) {
  // who is standing on each district's plaza right now
  const here: Record<string, string[]> = {};
  for (const [k, a] of Object.entries(actors)) {
    const d = placeOf(a, plan).district;
    if (d) (here[d] ??= []).push(k);
  }

  return (
    <>
      {Object.entries(DISTRICTS).map(([k, d]) => {
        const open = selected === k, people = here[k] ?? [], tier = tierFor(doneCounts[k] ?? 0);
        return (
          <section key={k} className={`rounded-lg border ${open ? "border-white/25 bg-white/[0.06]" : "border-white/10 bg-white/[0.02]"}`}>
            <button onClick={() => onSelect(open ? null : { key: k, kind: "district" })} aria-expanded={open}
              className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-white/5">
              <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{d.label}</span>
                <span className="block truncate text-xs text-[#a9a28e]">
                  {people.length ? `Here: ${people.map((p) => first(CREW[p].name)).join(", ")}` : "Nobody here right now"}
                </span>
              </span>
              <span className="shrink-0 text-xs text-[#a9a28e]">Tier {tier}</span>
            </button>

            {open && (
              <div className="space-y-3 border-t border-white/10 p-3 text-xs leading-relaxed">
                <p className="text-[#f3ead2]">{ABOUT[k].what}</p>
                <div>
                  <h4 className="mb-1 font-semibold uppercase tracking-wider text-[#a9a28e]">What happens here</h4>
                  <p>{ABOUT[k].happens}</p>
                </div>
                <div>
                  <h4 className="mb-1 font-semibold uppercase tracking-wider text-[#a9a28e]">Here now</h4>
                  {people.length === 0 ? <p className="text-[#8f8977]">Nobody. {first(d.name)} is at {placeOf(actors[k], plan).text}.</p> : (
                    <ul className="space-y-1">
                      {people.map((p) => (
                        <li key={p}>
                          <button onClick={() => onSelect({ key: p, kind: "bender" })}
                            className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-white/5">
                            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: CREW[p].color }} aria-hidden />
                            <span className="font-medium">{first(CREW[p].name)}</span>
                            <span className="truncate text-[#a9a28e]">{actors[p]?.label}</span>
                            <span className="ml-auto inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: STATE_DOT[states[p] ?? "idle"] }}
                              title={STATE_LABEL[states[p] ?? "idle"]} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <p className="text-[#8f8977]">Home of {d.name}. The building grows at 5 and 20 finished tasks ({doneCounts[k] ?? 0} so far).</p>
              </div>
            )}
          </section>
        );
      })}

      <h3 className="px-1 pt-3 text-xs font-semibold uppercase tracking-wider text-[#a9a28e]">Town places</h3>
      {Object.keys(plan.amenities).map((k) => {
        const p = PLACES[k], open = selected === k, people = here[k] ?? [];
        if (!p) return null;
        return (
          <section key={k} className={`rounded-lg border ${open ? "border-white/25 bg-white/[0.06]" : "border-white/10 bg-white/[0.02]"}`}>
            <button onClick={() => onSelect(open ? null : { key: k, kind: "district" })} aria-expanded={open}
              className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-white/5">
              <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: PLACE_COLOR }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{p.label}</span>
                <span className="block truncate text-xs text-[#a9a28e]">
                  {people.length ? `Here: ${people.map((x) => first(CREW[x].name)).join(", ")}` : "Nobody here right now"}
                </span>
              </span>
            </button>
            {open && (
              <div className="space-y-2 border-t border-white/10 p-3 text-xs leading-relaxed">
                <p className="text-[#f3ead2]">{p.what}</p>
                <p>{p.happens}</p>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

function PersonaCard({ p, color }: { p: Persona; color: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.03] p-2.5">
      <div className="flex items-baseline gap-2">
        <span className="font-semibold text-[#f3ead2]">{p.archetype}</span>
        <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold tracking-wider" style={{ background: `${color}33`, color: "#f3ead2" }}>{p.type}</span>
      </div>
      <p className="mt-1 italic text-[#cfc8b2]">&ldquo;{p.philosophy}&rdquo;</p>
      <ul className="mt-2 flex flex-wrap gap-1" aria-label="Traits">
        {p.traits.map((t) => <li key={t} className="rounded-full border border-white/15 px-2 py-0.5 text-[#cfc8b2]">{t}</li>)}
      </ul>
      <p className="mt-2 text-[#a9a28e]">Voice: {p.voice}</p>
    </div>
  );
}
