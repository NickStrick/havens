import { LOOSE_EVENTS, type ForgeEvent } from "./forge";

// The feed's view of the event stream: one run per task with its steps inside, plus loose
// events that belong to no run (a job held by the budget cap, a chat reply).

export type Run = {
  id: string; agent: string; task: string; start: number; end: number | null;
  outcome: "running" | "done" | "failed" | "other"; endDetail: string | null; cost: number | null;
  steps: ForgeEvent[];  // thinking and tool events, oldest first
};
export type Item = { kind: "run"; run: Run; ts: number } | { kind: "event"; e: ForgeEvent; ts: number };

const EARLIER = "(earlier task)";

/** Group the stream (newest first) into runs and loose events, newest activity first. */
export function group(events: ForgeEvent[]): Item[] {
  const items: Item[] = [];
  const open: Record<string, Run> = {};
  const startRun = (e: ForgeEvent, task: string): Run => {
    const run: Run = { id: `${e.agent}-${e.ts}`, agent: e.agent, task, start: e.ts, end: null, outcome: "running", endDetail: null, cost: null, steps: [] };
    items.push({ kind: "run", run, ts: e.ts });
    return run;
  };
  for (let i = events.length - 1; i >= 0; i--) {
    const e = events[i];
    if (LOOSE_EVENTS.has(e.type)) { items.push({ kind: "event", e, ts: e.ts }); continue; }
    if (e.type === "started") { open[e.agent] = startRun(e, e.detail); continue; }
    // a step or an ending whose start fell off the history still gets a card
    const run = open[e.agent] ?? (open[e.agent] = startRun(e, e.type === "tool" || e.type === "thinking" ? EARLIER : e.detail));
    if (e.type === "tool" || e.type === "thinking") { run.steps.push(e); continue; }
    run.end = e.ts;
    run.outcome = e.type === "done" ? "done" : e.type === "failed" ? "failed" : "other";
    if (run.task === EARLIER && e.type === "done") run.task = e.detail;
    run.endDetail = e.detail !== run.task ? e.detail : null;
    run.cost = e.cost;
    delete open[e.agent];
  }
  for (const it of items) if (it.kind === "run") it.ts = it.run.end ?? it.run.steps.at(-1)?.ts ?? it.run.start;
  return items.sort((a, b) => b.ts - a.ts);
}

