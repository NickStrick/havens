"""Nick's inbox: what the benders wrote that he should read or answer, at his own pace.

Built by code from vault folders (no model involved). Any markdown file can be read in the
app; a file with a ```form block also becomes an intake form (a quiz, a drill, a check-in).
Quiz answers stay on the server until Nick submits, then code grades them.

Form block (YAML), written by a bender inside its own file:

    ```form
    title: Quiz
    submit: Check answers
    fields:
      - id: q1
        type: choice          # text | textarea | choice | multi | scale | number | date | checkbox | info
        label: What does secrets detection scan?
        options: [Commits, Only the main branch, Docker images]
        answer: Commits       # optional: graded by code
        explain: It scans the git history, including old commits.
    ```
"""
import json, re, textwrap, threading, time
from datetime import datetime
from pathlib import Path
import yaml
from benders import VAULT

STATE = Path(__file__).parent / "state" / "inbox.json"
ANSWERS = VAULT / "Log/Answers"   # written by code, never by an agent
MAX_AGE_DAYS = 30
_lock = threading.Lock()

# folder, kind, who writes it
SOURCES = [
    ("Aikido/Study/Notes", "lesson", "scholar"),
    ("Aikido/Practice", "drill", "scholar"),
    ("Log/Reviews", "review", "coach"),
    ("Log/Briefs", "brief", "foreman"),
    ("Log/Ledger", "ledger", "ledger"),
    ("Content/Outlines", "outline", "herald"),
    ("Content/Research", "research", "scout"),
    ("Agents/Digest", "digest", "aide"),
    ("Agents/Relay", "relay", "aide"),
    ("Agents/Help", "help", "aide"),
]
TYPES = {"text", "textarea", "choice", "multi", "scale", "number", "date", "checkbox", "info"}
FORM_RE = re.compile(r"```form[ \t]*\r?\n(.*?)\r?\n[ \t]*```", re.S)  # the fence may be indented


def _load():
    try:
        return json.loads(STATE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _save(s):
    STATE.parent.mkdir(exist_ok=True)
    STATE.write_text(json.dumps(s, indent=2), encoding="utf-8")


def split_frontmatter(text):
    if text.lstrip().startswith("---") and text.count("---") >= 2:
        _, fm, body = text.split("---", 2)
        try:
            return yaml.safe_load(fm) or {}, body.lstrip()
        except yaml.YAMLError:
            pass
    return {}, text


def _title(body, path):
    m = re.search(r"^#\s+(.+)$", body, re.M)
    return m.group(1).strip() if m else path.stem


def _source(rel):
    for folder, kind, agent in SOURCES:
        if rel.startswith(folder + "/"):
            return kind, agent
    return None


def resolve(item_id):
    """Path for an inbox id, only inside a known source folder (no ../ tricks)."""
    p = (VAULT / item_id).resolve()
    if VAULT.resolve() not in p.parents or p.suffix != ".md" or not p.exists():
        return None
    rel = p.relative_to(VAULT.resolve()).as_posix()
    return (p, rel) if _source(rel) else None


def items(now=None):
    now = now or time.time()
    state, out = _load(), []
    for folder, kind, agent in SOURCES:
        root = VAULT / folder
        if not root.exists():
            continue
        for p in root.rglob("*.md"):
            mtime = p.stat().st_mtime
            if now - mtime > MAX_AGE_DAYS * 86400 or p.name.startswith("_"):
                continue
            rel = p.relative_to(VAULT).as_posix()
            text = p.read_text(encoding="utf-8", errors="ignore")
            fm, body = split_frontmatter(text)
            st = state.get(rel, {})
            out.append({
                "id": rel, "kind": kind, "agent": agent, "title": _title(body, p), "created": mtime,
                "seen": st.get("seen"), "done": st.get("done"), "has_form": bool(FORM_RE.search(body)),
                "needs_nick": str(fm.get("needs_nick", "")).lower() in ("yes", "true"),
                "score": (st.get("result") or {}).get("score"), "total": (st.get("result") or {}).get("total"),
            })
    out.sort(key=lambda i: -i["created"])
    return out[:200]


def parse_form(raw):
    """Validate a form block. Returns (spec for the browser, answer key for grading)."""
    data = yaml.safe_load(textwrap.dedent(raw)) or {}
    if isinstance(data, list):
        data = {"fields": data}
    fields, key = [], {}
    for i, f in enumerate(data.get("fields") or []):
        if not isinstance(f, dict):
            continue
        t = str(f.get("type", "text")).lower()
        if t not in TYPES:
            t = "text"
        fid = str(f.get("id") or f"q{i + 1}")
        field = {"id": fid, "type": t, "label": str(f.get("label", "")), "help": f.get("help"),
                 "required": bool(f.get("required", False)), "placeholder": f.get("placeholder")}
        if t in ("choice", "multi"):
            field["options"] = [str(o) for o in (f.get("options") or [])]
        if t == "scale":
            field["min"], field["max"] = int(f.get("min", 1)), int(f.get("max", 5))
            field["labels"] = f.get("labels")
        if "answer" in f and t != "info":
            key[fid] = {"answer": f["answer"], "explain": f.get("explain")}
        fields.append(field)
    spec = {"title": data.get("title"), "submit": data.get("submit") or ("Check answers" if key else "Submit"),
            "fields": fields, "graded": bool(key)}
    return spec, key


def read(item_id):
    r = resolve(item_id)
    if not r:
        return None
    p, rel = r
    kind, agent = _source(rel)
    fm, body = split_frontmatter(p.read_text(encoding="utf-8", errors="ignore"))
    form, key = None, {}
    m = FORM_RE.search(body)
    if m:
        try:
            form, key = parse_form(m.group(1))
        except yaml.YAMLError as e:
            form = {"title": "This form could not be read", "fields": [], "error": str(e), "graded": False}
        body = FORM_RE.sub("", body).rstrip()
    st = _load().get(rel, {})
    return {"id": rel, "kind": kind, "agent": agent, "title": _title(body, p), "markdown": body, "path": str(p),
            "frontmatter": {k: str(v) for k, v in fm.items()}, "form": form, "result": st.get("result"),
            "seen": st.get("seen"), "done": st.get("done")}


def mark(item_id, **flags):
    """flags: seen=True/False, done=True/False."""
    if not resolve(item_id):
        return False
    rel = resolve(item_id)[1]
    with _lock:
        s = _load()
        st = s.setdefault(rel, {})
        for k, v in flags.items():
            if v:
                st.setdefault(k, time.time())
            else:
                st.pop(k, None)
        _save(s)
    return True


def _norm(v):
    return re.sub(r"\s+", " ", str(v)).strip().lower()


def _correct(expected, given, ftype):
    if given is None or given == "" or given == []:
        return False
    if ftype == "multi":
        exp = expected if isinstance(expected, list) else [expected]
        got = given if isinstance(given, list) else [given]
        return {_norm(x) for x in exp} == {_norm(x) for x in got}
    if ftype in ("number", "scale"):
        try:
            return abs(float(given) - float(expected)) < 1e-9
        except (TypeError, ValueError):
            return False
    accepted = expected if isinstance(expected, list) else [expected]
    return _norm(given) in {_norm(a) for a in accepted}


def submit(item_id, answers):
    """Grade (code, not a model), save to Log/Answers/, mark done. Returns the result."""
    r = resolve(item_id)
    if not r:
        return None
    p, rel = r
    fm, body = split_frontmatter(p.read_text(encoding="utf-8", errors="ignore"))
    m = FORM_RE.search(body)
    if not m:
        return None
    spec, key = parse_form(m.group(1))
    answers = answers if isinstance(answers, dict) else {}
    fields = {}
    for f in spec["fields"]:
        if f["type"] == "info":
            continue
        given = answers.get(f["id"])
        res = {"given": given}
        if f["id"] in key:
            res.update(correct=_correct(key[f["id"]]["answer"], given, f["type"]),
                       answer=key[f["id"]]["answer"], explain=key[f["id"]]["explain"])
        fields[f["id"]] = res
    graded = [v for v in fields.values() if "correct" in v]
    result = {"score": sum(1 for v in graded if v["correct"]) if graded else None,
              "total": len(graded) if graded else None, "fields": fields, "at": time.time()}

    # keep a plain record in the vault, so Suri and Mirelle can see what stuck
    ANSWERS.mkdir(parents=True, exist_ok=True)
    out = ANSWERS / f"{datetime.now():%Y-%m-%d}-{p.stem}.md"
    lines = [f"---\nsource: \"[[{p.stem}]]\"\nkind: {_source(rel)[0]}\n"
             + (f"score: {result['score']}\ntotal: {result['total']}\n" if graded else "") + "---",
             f"# Answers: {_title(body, p)}", ""]
    for f in spec["fields"]:
        if f["type"] == "info":
            continue
        v = fields[f["id"]]
        given = v["given"] if not isinstance(v["given"], list) else ", ".join(map(str, v["given"]))
        mark_ = "" if "correct" not in v else (" ✓" if v["correct"] else f" ✗ (answer: {v['answer']})")
        lines += [f"**{f['label']}**", f"{given if given not in (None, '') else '(blank)'}{mark_}", ""]
    out.write_text("\n".join(lines), encoding="utf-8")

    with _lock:
        s = _load()
        st = s.setdefault(rel, {})
        st["result"] = result
        st.setdefault("seen", time.time())
        st.setdefault("done", time.time())
        _save(s)
    return result
