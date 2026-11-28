"use client";
import { useForge, type ForgeEvent } from "./forge";
import { CREW } from "./districts";
import { startDemoInbox } from "./inbox";

// Demo mode: simulated events pushed into the local store only.
// Nothing is sent to the forge, so no agent runs and nothing is spent.
const SCRIPTS: Record<string, { tools: string[]; think: string[] }> = {
  scholar: { tools: ["Glob Aikido/Study/Docs/Code Scanning/*.md", "Read Aikido/Study/Docs/Code Scanning/_Index.md", "Write Aikido/Study/Notes/demo-secrets.md"], think: ["Secrets detection: plain words first, then the scan flow."] },
  coach: { tools: ["Read Log/Reviews/2026-11-06-daily.md", "Write Log/Reviews/demo-daily.md"], think: ["Pattern: rushing past pricing questions."] },
  ledger: { tools: ["Read Log/Ledger/Impact Ledger.md", "Edit Log/Ledger/Impact Ledger.md"], think: ["Month table from the given JSON."] },
  foreman: { tools: ["Read Log/Targets.md", "Write Log/Briefs/demo.md"], think: ["Today: study block, one practice rep, video."] },
  herald: { tools: ["Read Content/Content Plan.md", "Write Content/Outlines/demo.md"], think: ["Hook first: the 2,500 cold calls."] },
  scout: { tools: ["Write Content/Research/demo-scout.md", "Write Content/Ideas/demo-idea.md"], think: ["Outliers share a contrarian first line."] },
  runner: { tools: ["Edit Inbox/demo-note.md"], think: ["Routed to Content/Ideas/."] },
  aide: { tools: [], think: [] },
};

let timer: ReturnType<typeof setTimeout> | null = null;

function push(agent: string, type: string, detail: string, cost: number | null = null) {
  const e: ForgeEvent = { ts: Date.now() / 1000, agent, type, detail, cost };
  useForge.getState().push(e);
}

export function startDemo() {
  if (timer) return;
  startDemoInbox();
  const st = useForge.getState();
  if (Object.keys(st.benders).length === 0) {
    useForge.setState({
      benders: Object.fromEntries(Object.entries(CREW).map(([k, d]) => [k, {
        name: d.name, bends: d.element, role: d.role, model: "demo", turns: 0, writes: [],
      }])),
    });
  }
  // Sahrin is never picked at random: she only runs when someone's task fails
  const keys = Object.keys(CREW).filter((k) => k !== "aide");
  const runOne = (agent = keys[Math.floor(Math.random() * keys.length)], task = "demo-task", failChance = 0.12) => {
    const s = SCRIPTS[agent];
    const end = 2400 + s.tools.length * 1500 + 800;
    const steps: [number, () => void][] = [
      [0, () => push(agent, "started", task)],
      [1200, () => push(agent, "thinking", s.think[0])],
      ...s.tools.map((t, i) => [2400 + i * 1500, () => push(agent, "tool", t)] as [number, () => void]),
      [end, () => {
        if (Math.random() < failChance) {
          push(agent, "failed", "error_max_turns (demo)", 0.05);
          setTimeout(() => help(agent, task), 4000); // the forge queues Sahrin after a failure
        } else push(agent, "done", task, +(0.02 + Math.random() * 0.2).toFixed(4));
      }],
    ];
    steps.forEach(([ms, fn]) => setTimeout(fn, ms));
  };
  // Sahrin reads the failed task, files a note, and queues one retry (which always succeeds here)
  const help = (agent: string, task: string) => {
    const name = CREW[agent].name.split(" ")[0];
    const steps: [number, () => void][] = [
      [0, () => push("aide", "started", `help-${agent}-${task}`)],
      [1500, () => push("aide", "tool", `Read Agents/Queue/${task}.md`)],
      [3500, () => push("aide", "thinking", `${name} ran out of turns. Narrower task, same budget.`)],
      [5500, () => push("aide", "tool", `Write Agents/Help/${task}.md`)],
      [7000, () => push("aide", "tool", `Write Agents/Queue/${task}-retry.md`)],
      [8500, () => push("aide", "done", `help-${agent}-${task}`, 0.012)],
      [10_000, () => runOne(agent, `${task}-retry`, 0)],
    ];
    steps.forEach(([ms, fn]) => setTimeout(fn, ms));
  };
  const loop = () => { runOne(); timer = setTimeout(loop, 2500 + Math.random() * 3500); };
  loop();
}
