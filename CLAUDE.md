# Ellora: project context for Claude Code

## What this is
Nick's personal AI agent system. Python agents ("benders") read and write an
Obsidian vault, a FastAPI server ("the forge") runs them on schedules and
streams events, and a Next.js app shows a scoreboard dashboard plus Ellora,
a 2D hex-map town where each bender has a district.

Full step-by-step build guide: docs/BUILD_GUIDE.md (exported from the Claude
doc "Seven Havens Agent Command Center: Build Guide"). Follow its steps and
code unless this file says otherwise.

## Purpose (why decisions are made the way they are)
1. Make Nick the best Solutions Engineer at Aikido Security: study, practice,
   daily logging, reflection, and numbers for salary talks and his resume.
2. Build his personal brand on YouTube (The Shifu Builder): daily videos on
   skill acquisition, communication and technical leadership.
Books and his business (Stricker Digital) are parked in vault/Someday/.

## Machine and paths
- Windows, PowerShell 7 (not Windows PowerShell 5.1). No WSL.
- Project root: C:\_Agents\havens
  - vault\      Obsidian vault (agents' memory and task queue)
  - forge\      Python agent server (uv project, Python 3.12)
  - haven-app\  Next.js app (dashboard + /ellora)
- forge\benders.py has VAULT = Path(r"C:\_Agents\havens\vault")
- API key lives in forge\.env (gitignored). Never print it or commit it.
- The forge runs on port 8787, not the guide's 8000 (Splunk owns 8000 here).
  Every http://localhost:8000 / ws://localhost:8000 in the guide means 8787.
- The project vault is separate from Nick's personal vault on purpose.
  Never point any agent at C:\Users\stric\Documents\Obsidian Vault.

## Hard rules
- NO customer data, ever. No company names, contacts, call notes,
  transcripts, findings or calendar titles in the vault or in prompts.
  Nick logs counts, self-scores and generic lessons only. No calendar
  integration for this reason.
- Code counts, agents write. All numbers (metrics, YouTube stats, outlier
  scores) are computed in Python and passed to agents as JSON with
  "use as given, never recount".
- Agents never edit Journal/ entries. Suri only writes Journal/Themes/.
- Each bender writes only to its own folders (its "territory" in BENDERS).
  Planned: a PreToolUse hook that enforces this in code.
- The vault is in git. Commit before agent runs so changes can be diffed
  and reverted.

## Decisions already made (don't revisit unless Nick asks)
- Build our own Next.js app. Bot Crossing (github.com/Station-Sciences/
  bot-crossing, MIT) is only a design reference. Don't copy its crew
  character (reserved by its trademark policy).
- Ellora v1 is 2D: SVG hex grid in a Civ VI / classic StarCraft style.
  Camera is zoom and pan only (lib/camera.ts, added at Nick's request): zoom 1 shows
  the whole map, it opens on the town. No rotation, no game engine. 3D is version 2.0.
- Each map template (lib/maps.ts) is a whole world: its own walled town (TownSpec:
  wall outline, gates, district spots; built and validated by lib/town.ts) and a seeded,
  deterministic landscape. Chosen on /ellora/maps and saved in the browser. Five so far.
  Town rules: districts at least 3 hexes apart, one clean wall loop, gates on straight
  wall runs, Dune Watch on a NE-SW wall run (its art faces that way).
- Map shapes are original small worlds (continents, straits, peninsulas, island chains).
  Don't trace the Avatar world map or any other franchise geography.
- Wildlife (lib/wildlife.ts, one 8 x 11 sheet per creature, anchors in SPECIES) lives only
  outside the walls: never in a town or the ring around it, never on water, mountains or
  roads. Every path is checked.
- Art details: bender sheets have west-facing practice/idle/sleep rows (last two rows), used
  instead of mirroring; creature sheets have SW idle/special rows 12-13. District tiles come
  in tiers 1-3 and day/dawn/dusk/night; town places grow with the brigade (tier 2 at 40
  finished tasks, tier 3 at 160). Duskwing flies all day, busiest at dusk and night; one Glassfin serpent per
  map. Fx, ambient loops, weather and UI boards are imported to public/assets but not wired yet.
- Every town also has six town places with no bender (Neighborhood, Market, Training Yard,
  Farm, Garden, Animal Pen; PLACES in lib/districts.ts). lib/town.ts places them by code:
  one clear hex from any building, off the square and gate approaches, all on a road.
- Art comes later from Claude Design as transparent PNGs in
  haven-app/public/assets/ (same camera angle and light for every asset).
  Placeholders until then. Bender designs are original, element-inspired,
  never copied from the Avatar franchise.
- Story assets live in vault/Stories/ (Story Bank/Star, Full, Raw Stories;
  Origin/Master Origin). There is no separate Story Bank.md.
- Anthropic API is prepaid ($20 credits, auto-reload off) as the spend cap.
- Budget target: $15-20/month. Enforced in code (forge/settings.py + fire()/gate()
  in server.py): monthly cap (default $18) holds all scheduled and queued runs;
  saver mode is the DEFAULT plan (~$6/mo); normal plan ~$16.50 is opt-in. Auto-saver at 70% of cap.
  Each job in server.py JOBS has a normal and a saver profile (model, effort,
  max_usd per run). SE core (lessons, coaching, Rep Review, ledger) stays on
  Sonnet; routine jobs run on Haiku. Toggles live on the dashboard.
- Nick doesn't want paid test runs until the whole app (incl. Ellora) is done.
  Test with offline stubs, sample data and in-memory DBs instead.

## The brigade (keys used in code)
| key | name | bends | job |
| scholar | Mirelle Tidecall | water | daily Aikido/AppSec lessons, quizzes, drills (build first) |
| coach | Suri Windquill | air | nightly reflection coaching, Sunday Rep Review, journal themes |
| ledger | Brannoc Ironvein | metal | monthly Impact Ledger, resume bullets, negotiation brief |
| foreman | Tovan Stoneward | earth | morning brief from Nick's own plan |
| herald | Kael Emberline | fire | tomorrow's video outline |
| scout | Dara Sandseer | sand | weekly YouTube research via forge/scout.py |
| runner | Zeph Sparkrun | lightning | inbox triage (Haiku) |
| aide | Sahrin | all | executive assistant (Meditation Sanctum): daily digest of everyone's work, relays Nick's changes as standing notes (Agents/Notes/, read by every run), help desk on failed tasks (one checked retry), live read-only chat (forge/chat.py; transcript stays in the browser) |
Models: claude-sonnet-5-5 by default, claude-haiku-5-5 for runner.

## Current status (Nov 8, 2026)
- Done: Step 0 installs, vault folder structure, Stories imported,
  forge\benders.py created. Context files added: vault/Content/Brand.md,
  Content Plan.md, Someday/Stricker Digital.md, Agents/Roles/herald.md,
  scout.md, plus forge/scout.py and forge/creators.yaml.
- Next: finish Step 2 (Mirelle's role file, run_queue.py, first run).
- Open items:
  - Nick's Aikido interview notes still need turning into vault/Aikido/Study/.
  - The Alexanderthecreate YouTube handle in creators.yaml is unconfirmed.
  - The claude_agent_sdk usage in the guide (query, ClaudeAgentOptions,
    message classes, total_cost_usd) was written from memory. Check it
    against the installed package version and fix any mismatches.

## How to work with Nick
- Senior full-stack dev (was dev for 6 years, now solutions engineer at Aikido Security) (React, Next.js, TS, Node, Postgres, AWS), new to
  agents, Python tooling and Windows dev setup. Give step-by-step
  instructions with exact PowerShell commands and full file contents.
- Busy schedule: keep steps small and weekend-sized.
- Writing rules for any content he'll publish: short declarative
  sentences, no em dashes, no "genuinely"/"truly", no "it's not just",
  no "not X but Y". Outlines, never full scripts.
