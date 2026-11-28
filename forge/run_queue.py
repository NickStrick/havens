import asyncio, json, shutil
from datetime import datetime
import yaml
from dotenv import load_dotenv
from claude_agent_sdk import (query, ClaudeAgentOptions, AssistantMessage,
                              TextBlock, ToolUseBlock, ResultMessage)
from benders import BENDERS, VAULT

load_dotenv()
QUEUE, DONE = VAULT / "Agents/Queue", VAULT / "Agents/Done"
HELP = VAULT / "Agents/Help"   # Sahrin's notes to Nick
NOTES = VAULT / "Agents/Notes" # standing notes Sahrin relays from Nick, read by every run
AIDE = "aide"                  # Sahrin, the executive assistant
MAX_USD_PER_RUN = 0.60  # default hard stop for a single task (jobs set their own)
TOOLS = ["Read", "Glob", "Grep", "Write", "Edit"]  # only these are loaded: smaller prompt, lower cost
TRACE_LINES = 15        # last tool calls and notes passed to Sahrin when a task fails
RETRY_TURNS = 1.5       # a retry may get at most this many times the bender's turns


def help_profile():
    """Model, effort and cost cap for Sahrin's help runs, or None when the help desk is off.
    The server replaces this with the help_desk job's normal/saver profile and its on/off switch."""
    return {"model": "claude-haiku-5-5", "effort": "low", "max_usd": 0.06}


# Windows defaults to cp1252, which breaks on emoji and smart quotes, so always use UTF-8.
def read_task(path):
    text = path.read_text(encoding="utf-8")
    if not text.lstrip().startswith("---") or text.count("---") < 2:
        return {}, text.strip()  # no frontmatter: process() reports and skips it
    _, fm, body = text.split("---", 2)
    return yaml.safe_load(fm) or {}, body.strip()


def write_task(path, meta, body):
    path.write_text(f"---\n{yaml.safe_dump(meta, sort_keys=False)}---\n{body}\n",
                    encoding="utf-8")


def persona(name):
    """The bender's personality, from personalities.json. It shapes voice only."""
    p = BENDERS[name].get("personality")
    if not p:
        return ""
    return (f"\n\nYour personality: {p['archetype']} ({p['type']}). Traits: {', '.join(p['traits'])}. "
            f"Motto: \"{p['philosophy']}\" Voice: {p['voice']} "
            "Personality shapes how you write. It never changes the facts, the numbers or your rules.")


def standing_notes(name):
    """Nick's standing instructions, relayed by Sahrin: Agents/Notes/all.md and <bender>.md."""
    parts = []
    for f in ("all", name):
        p = NOTES / f"{f}.md"
        if p.exists():
            parts.append(p.read_text(encoding="utf-8", errors="ignore")[:3000].strip())
    if not parts:
        return ""
    return ("\n\nStanding notes from Nick, relayed by Sahrin. Follow them unless they break "
            "a rule above:\n\n" + "\n\n".join(parts))


def snapshot():
    """Every queue file's text, to see what a run changed."""
    return {p: p.read_text(encoding="utf-8") for p in QUEUE.glob("*.md")}


async def run(task_path, emit):
    meta, body = read_task(task_path)
    name = meta["agent"]
    bender = BENDERS[name]
    role = (VAULT / "Agents/Roles" / f"{name}.md").read_text(encoding="utf-8")
    meta["status"] = "working"
    meta.pop("error", None)
    write_task(task_path, meta, body)
    await emit(name, "started", task_path.stem)
    before = snapshot() if name == AIDE else None

    # The task's own frontmatter wins (scheduled jobs set it), then the bender's defaults.
    model = meta.get("model") or bender["model"]
    effort = meta.get("effort") or bender.get("effort", "medium")
    max_usd = float(meta.get("max_usd") or bender.get("max_usd", MAX_USD_PER_RUN))
    turns = int(meta.get("max_turns") or bender["turns"])
    options = ClaudeAgentOptions(
        system_prompt=(f"{role}{persona(name)}\n\nYou may read anything in the vault. "
                       f"Only create or edit files inside: {', '.join(bender['writes'])}. "
                       "Be efficient: read only the files you need, and don't re-read files "
                       "already pasted into the task. "
                       f"Today is {datetime.now():%A %Y-%m-%d}.{standing_notes(name)}"),
        cwd=str(VAULT),
        tools=TOOLS,
        allowed_tools=TOOLS,
        permission_mode="acceptEdits",
        model=model,
        effort=effort,
        max_turns=turns,
        max_budget_usd=max_usd,
    )
    trace = []
    try:
        result = None
        async for msg in query(prompt=body, options=options):
            if isinstance(msg, AssistantMessage):
                for block in msg.content:
                    if isinstance(block, ToolUseBlock):
                        target = block.input.get("file_path") or block.input.get("pattern", "")
                        trace.append(f"tool: {block.name} {target}")
                        await emit(name, "tool", f"{block.name} {target}")
                    elif isinstance(block, TextBlock):
                        trace.append(f"note: {block.text[:200]}")
                        await emit(name, "thinking", block.text[:200])
            elif isinstance(msg, ResultMessage):
                result = msg
                meta["cost_usd"] = round(msg.total_cost_usd or 0, 4)
        if result is None:
            meta["status"], meta["error"] = "failed", "no result message"
        elif result.is_error:  # e.g. ran out of turns (stamina) or budget
            meta["status"], meta["error"] = "failed", result.subtype
        else:
            meta["status"] = "done"
    except Exception as e:
        meta["status"], meta["error"] = "failed", str(e)
    if before is not None:
        for line in police_queue(before, task_path):
            await emit(AIDE, "thinking", line)
    meta["finished"] = datetime.now().isoformat(timespec="minutes")
    write_task(task_path, meta, body)
    if meta["status"] == "done":
        shutil.move(task_path, DONE / task_path.name)
        # a retry that worked closes the task it replaced
        orig = QUEUE / f"{meta.get('retry_of')}.md"
        if meta.get("retry_of") and orig.exists():
            shutil.move(orig, DONE / orig.name)
    elif meta["status"] == "failed":
        queue_help(task_path, meta, body, trace[-TRACE_LINES:], turns, model, max_usd)
    await emit(name, meta["status"], meta.get("error") or task_path.stem, meta.get("cost_usd"))


# ---------- Sahrin: help after a failure ----------

def queue_help(task_path, meta, body, trace, turns, model, max_usd):
    """Code decides when Sahrin helps: a failed task that isn't hers and isn't already a retry.
    The facts go in as JSON, so she never has to count or guess them."""
    if meta["agent"] == AIDE or meta.get("retry_of") or AIDE not in BENDERS:
        return None
    profile = help_profile()
    if not profile:
        return None
    path = QUEUE / f"{task_path.stem}-help.md"
    if path.exists() or (DONE / path.name).exists():
        return None
    HELP.mkdir(exist_ok=True)
    bender = BENDERS[meta["agent"]]
    facts = {
        "task": task_path.stem, "agent": meta["agent"], "bender": bender["name"],
        "territory": bender["writes"], "error": meta.get("error"), "cost_usd": meta.get("cost_usd"),
        "model": model, "max_turns": turns, "max_usd": max_usd,
        "retry_max_turns": int(bender["turns"] * RETRY_TURNS), "finished": meta.get("finished"),
        "last_steps": trace,
    }
    help_body = (
        "A task failed. The facts below are computed by code: use as given, never recount.\n\n"
        f"```json\n{json.dumps(facts, indent=2)}\n```\n\n"
        f"The failed task file is Agents/Queue/{task_path.stem}.md. Its body:\n\n"
        f"<task>\n{body[:4000]}\n</task>\n\n"
        f"Write your note to Agents/Help/{task_path.stem}.md. If a retry is safe, write it to "
        f"Agents/Queue/{task_path.stem}-retry.md with `retry_of: {task_path.stem}` in its frontmatter."
    )
    write_task(path, {"agent": AIDE, "status": "todo", "created": datetime.now().strftime("%Y-%m-%d"),
                      "helps": task_path.stem, **profile}, help_body)
    print(f"[queue] queued help for {task_path.name}")
    return path


def police_queue(before, own_task):
    """After Sahrin runs: undo any edit to an existing queue file, and check every new file is a
    valid retry. Returns lines for the event stream."""
    out = []
    after = snapshot()
    for p, text in before.items():
        if p == own_task:
            continue
        if after.get(p) != text:
            p.write_text(text, encoding="utf-8")
            out.append(f"undid an edit to {p.name}: only new retry files are allowed")
    for p in after:
        if p not in before:
            reason = accept_retry(p)
            out.append(f"retry {p.stem} " + ("queued" if reason is None else f"rejected: {reason}"))
    return out


def accept_retry(p):
    """A new queue file from Sahrin must retry one failed task, once, for the same bender, at
    no more than the original's model and budget. Returns None if accepted, else the reason."""
    meta, body = read_task(p)
    orig_name = meta.get("retry_of")
    orig = QUEUE / f"{orig_name}.md" if orig_name else None
    om, ob = read_task(orig) if orig and orig.exists() else ({}, "")
    reason = (
        "retry_of must name a task in Agents/Queue" if not om
        else "the original task has not failed" if om.get("status") != "failed"
        else "that task was already retried once" if om.get("retried") or om.get("retry_of")
        else "a retry must go to the same bender" if meta.get("agent") != om.get("agent")
        else "the retry has no task text" if not body
        else None
    )
    if reason:
        write_task(p, {"agent": AIDE, **meta, "status": "rejected", "error": reason}, body)
        return reason
    clean = {"agent": om["agent"], "status": "todo", "created": datetime.now().strftime("%Y-%m-%d"),
             "retry_of": orig_name}
    for k in ("model", "effort", "max_usd"):  # same power and budget as the original, never more
        if om.get(k):
            clean[k] = om[k]
    cap = int(BENDERS[om["agent"]]["turns"] * RETRY_TURNS)
    try:
        if meta.get("max_turns"):
            clean["max_turns"] = max(1, min(int(meta["max_turns"]), cap))
    except (TypeError, ValueError):
        pass
    write_task(p, clean, body)
    om["retried"] = p.stem
    write_task(orig, om, ob)
    return None


def reset_stuck():
    """A task left at 'working' means the server stopped mid-run. Put it back to todo."""
    for path in QUEUE.glob("*.md"):
        meta, body = read_task(path)
        if meta.get("status") == "working":
            meta["status"] = "todo"
            write_task(path, meta, body)
            print(f"[queue] reset stuck task {path.name}")


_last_block = None


async def process(emit, gate=None):
    """Run every todo task. `gate()` returns None to allow, or a reason to hold the queue
    (the monthly cap). A task with `force: true` in its frontmatter skips the gate.
    Tasks queued during the pass (Sahrin's help, a retry) run in the same pass."""
    global _last_block
    seen = set()
    while True:
        todo = [p for p in sorted(QUEUE.glob("*.md")) if p not in seen]
        if not todo:
            return
        for path in todo:
            seen.add(path)
            meta, _ = read_task(path)
            if not meta.get("agent"):
                print(f"[queue] skipping {path.name}: no frontmatter with agent/status")
                continue
            if meta.get("status") != "todo" or meta.get("agent") not in BENDERS:
                continue
            reason = gate() if gate else None
            if reason and not meta.get("force"):
                if reason != _last_block:  # announce once, not every 30 s
                    await emit(meta["agent"], "held", f"{path.stem}: {reason}")
                    _last_block = reason
                continue
            _last_block = None
            await run(path, emit)


async def print_emit(agent, type, detail="", cost=None):
    print(f"[{agent}] {type} {detail}" + (f" (${cost})" if cost is not None else ""))


if __name__ == "__main__":
    # CLI mode: run the queue once and print events
    reset_stuck()
    asyncio.run(process(print_emit))
