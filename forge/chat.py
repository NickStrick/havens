"""Live chat with Sahrin. Read-only: she can look through the vault to answer, but writes
nothing. A change for the team comes back as a <relay> suggestion that Nick confirms in the
app (which then calls POST /relay). The transcript lives in Nick's browser, not the vault.

Streams newline-delimited JSON:
  {"t": "text", "v": "..."}   reply text as it is written
  {"t": "tool", "v": "..."}   what she is reading
  {"t": "done", "cost": 0.01}
  {"t": "error", "v": "..."}
"""
import json
from datetime import datetime
from claude_agent_sdk import (query, ClaudeAgentOptions, AssistantMessage, TextBlock,
                              ToolUseBlock, ResultMessage, StreamEvent)
from benders import BENDERS, VAULT
import run_queue

TOOLS = ["Read", "Glob", "Grep"]
MAX_MESSAGES = 12      # transcript turns sent with each reply
MAX_CHARS = 2000       # per message

CHAT_RULES = """
## Live chat

You are chatting with Nick in the Ellora app right now. This is not one of your
three jobs: answer him directly.
- Reply in a few short sentences. Light markdown is fine. Lead with the answer.
- To answer about the team's work, read the vault with Read, Glob and Grep. Read
  only what you need. The facts below are computed by code: use them as given.
- You cannot write or change anything from chat.
- When Nick wants something changed for the team (a priority, a preference, a
  correction), end your reply with the instruction you would relay, in plain
  words, inside <relay>...</relay>. One instruction. Nick confirms it with a
  button. Don't add a relay for questions or small talk.
- If it needs a code or schedule change, say so instead of relaying it.
- No customer data, ever. If Nick shares a company name, contact or call
  detail, don't repeat it, and remind him to keep it out of Ellora.
"""


def system_prompt(facts: dict) -> str:
    role = (VAULT / "Agents/Roles/aide.md").read_text(encoding="utf-8")
    return (f"{role}{run_queue.persona('aide')}\n{CHAT_RULES}\n"
            f"Today is {datetime.now():%A %Y-%m-%d %H:%M}.\n\n"
            f"Today's facts (last 24 hours):\n```json\n{json.dumps(facts, indent=1)}\n```"
            f"{run_queue.standing_notes('aide')}")


def transcript(messages: list) -> str:
    """The recent conversation as one prompt. The last message is Nick's."""
    turns = []
    for m in messages[-MAX_MESSAGES:]:
        who = "Nick" if m.get("role") == "user" else "Sahrin"
        text = str(m.get("text", "")).strip()[:MAX_CHARS]
        if text:
            turns.append(f"{who}: {text}")
    return "Conversation so far:\n\n" + "\n\n".join(turns) + "\n\nReply to Nick's last message."


async def reply(messages: list, facts: dict, profile: dict):
    """Yield stream events (dicts) for one reply."""
    options = ClaudeAgentOptions(
        system_prompt=system_prompt(facts),
        cwd=str(VAULT), tools=TOOLS, allowed_tools=TOOLS, permission_mode="default",
        model=profile["model"], effort=profile["effort"], max_turns=6,
        max_budget_usd=profile["max_usd"], include_partial_messages=True,
    )
    streamed, after_tool, cost = False, False, None
    async for msg in query(prompt=transcript(messages), options=options):
        if isinstance(msg, StreamEvent):
            ev = msg.event or {}
            d = ev.get("delta") or {}
            if ev.get("type") == "content_block_delta" and d.get("type") == "text_delta" and d.get("text"):
                streamed = True
                yield {"t": "text", "v": ("\n\n" if after_tool else "") + d["text"]}
                after_tool = False
        elif isinstance(msg, AssistantMessage):
            for block in msg.content:
                if isinstance(block, ToolUseBlock):
                    target = block.input.get("file_path") or block.input.get("pattern", "")
                    yield {"t": "tool", "v": f"{block.name} {str(target).replace(str(VAULT), '').lstrip(chr(92) + '/')}"}
                    after_tool = streamed
                elif isinstance(block, TextBlock) and not streamed:
                    yield {"t": "text", "v": block.text}  # no partial messages: send whole
        elif isinstance(msg, ResultMessage):
            cost = round(msg.total_cost_usd or 0, 4)
            if msg.is_error:
                yield {"t": "error", "v": f"Sahrin stopped early ({msg.subtype})."}
    yield {"t": "done", "cost": cost}
