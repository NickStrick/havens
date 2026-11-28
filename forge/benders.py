import json
from pathlib import Path

VAULT = Path(r"C:\_Agents\havens\vault")

# Power = model, Stamina = turns, Territory = writes
BENDERS = {
    "scholar": {"name": "Mirelle Tidecall", "bends": "water", "role": "Scholar",
                "model": "claude-sonnet-5-5", "turns": 30,
                "writes": ["Aikido/Study/Notes", "Aikido/Practice", "Aikido/Playbook"]},
    "coach":   {"name": "Suri Windquill", "bends": "air", "role": "Coach",
                "model": "claude-sonnet-5-5", "turns": 25, "writes": ["Log/Reviews", "Journal/Themes"]},
    "ledger":  {"name": "Brannoc Ironvein", "bends": "metal", "role": "Scorekeeper",
                "model": "claude-sonnet-5-5", "turns": 15, "writes": ["Log/Ledger"]},
    "foreman": {"name": "Tovan Stoneward", "bends": "earth", "role": "Foreman",
                "model": "claude-haiku-5-5", "turns": 20, "writes": ["Log/Briefs"]},
    "herald":  {"name": "Kael Emberline", "bends": "fire", "role": "Herald",
                "model": "claude-sonnet-5-5", "turns": 20, "writes": ["Content/Outlines"]},
    "scout":   {"name": "Dara Sandseer", "bends": "sand", "role": "Scout",
                "model": "claude-haiku-5-5", "turns": 20, "writes": ["Content/Research", "Content/Ideas"]},
    "runner":  {"name": "Zeph Sparkrun", "bends": "lightning", "role": "Runner",
                "model": "claude-haiku-5-5", "turns": 10, "writes": ["Inbox"]},
    # Chief of staff: daily digest of everyone's work, relays Nick's changes to the team
    # (Agents/Notes), and helps when a task fails (one retry, checked in code).
    "aide":    {"name": "Sahrin", "bends": "all", "role": "Executive Assistant",
                "model": "claude-haiku-5-5", "turns": 12,
                "writes": ["Agents/Help", "Agents/Queue", "Agents/Digest", "Agents/Notes", "Agents/Relay"]},
}

# Personalities live in personalities.json (the app syncs a copy for the side panel).
# They shape each bender's voice in run_queue, never the facts or the rules.
_P = json.loads((Path(__file__).parent / "personalities.json").read_text(encoding="utf-8"))
for _k, _b in BENDERS.items():
    _b["personality"] = _P.get(_k)
