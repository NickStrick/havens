"use client";
import { useEffect } from "react";
import { create } from "zustand";
import { FORGE_HTTP, useForge } from "./forge";
import { CREW } from "./districts";
import { openModal, patchModal } from "./modal";
import { toast } from "./toast";

// Nick's inbox: lessons, quizzes, drills, digests and notes the benders wrote, read and
// answered at his own pace. The forge builds it from the vault and grades quizzes in code.

export type FieldType = "text" | "textarea" | "choice" | "multi" | "scale" | "number" | "date" | "checkbox" | "info";
export type Field = {
  id: string; type: FieldType; label: string; help?: string | null; required?: boolean; placeholder?: string | null;
  options?: string[]; min?: number; max?: number; labels?: string[] | null;
};
export type FormSpec = { title?: string | null; submit?: string; fields: Field[]; graded?: boolean; error?: string };
export type FieldResult = { given: unknown; correct?: boolean; answer?: unknown; explain?: string | null };
export type FormResult = { score: number | null; total: number | null; fields: Record<string, FieldResult> };
export type Answers = Record<string, unknown>;

export type InboxItem = {
  id: string; kind: string; agent: string; title: string; created: number;
  seen: number | null; done: number | null; has_form: boolean; needs_nick: boolean;
  score: number | null; total: number | null;
};
type Detail = InboxItem & { markdown: string; form: FormSpec | null; result: FormResult | null; path?: string };

export const KIND_LABEL: Record<string, string> = {
  lesson: "Lesson", drill: "Drill", review: "Coaching", brief: "Brief", ledger: "Ledger", outline: "Outline",
  research: "Research", digest: "Digest", relay: "Relay", help: "Help note",
};

type Store = {
  items: InboxItem[]; loaded: boolean; offline: boolean; demo: boolean;
  set: (p: Partial<Store>) => void;
};
export const useInbox = create<Store>((set) => ({ items: [], loaded: false, offline: false, demo: false, set: (p) => set(p) }));

const api = async <T,>(path: string, body?: unknown): Promise<T> => {
  const r = await fetch(`${FORGE_HTTP}${path}`, body === undefined ? undefined
    : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
};

/** Reload the list. New items raise a toast (and a desktop alert when the tab is hidden). */
export async function refreshInbox() {
  const st = useInbox.getState();
  if (st.demo) return;
  try {
    const { items } = await api<{ items: InboxItem[] }>("/inbox");
    announce(items);
    st.set({ items, loaded: true, offline: false });
  } catch {
    st.set({ loaded: true, offline: true });
  }
}

// ---- alerts for new items -----------------------------------------------------

const KNOWN_KEY = "inbox.known";
function announce(items: InboxItem[]) {
  let known: string[] | null = null;
  try { known = JSON.parse(localStorage.getItem(KNOWN_KEY) ?? "null"); } catch { /* storage blocked */ }
  const fresh = known ? items.filter((i) => !known!.includes(i.id) && !i.done) : []; // first visit: no flood
  try { localStorage.setItem(KNOWN_KEY, JSON.stringify(items.map((i) => i.id))); } catch { /* not saved */ }
  for (const i of fresh.slice(0, 3)) {
    const who = CREW[i.agent]?.name.split(" ")[0] ?? i.agent;
    const what = `${KIND_LABEL[i.kind] ?? i.kind} from ${who}${i.has_form ? " · has a form" : ""}`;
    toast({ title: i.title, body: what, action: { label: "Open", run: () => openItem(i.id) } });
    if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
      const n = new Notification(i.title, { body: what, tag: i.id });
      n.onclick = () => { window.focus(); openItem(i.id); n.close(); };
    }
  }
  if (fresh.length > 3) toast({ title: `${fresh.length - 3} more new items`, body: "Open the inbox to see them all." });
}

/** Keep the inbox fresh: on mount, every minute, and right after any bender finishes. */
export function useInboxSync() {
  const lastDone = useForge((s) => s.events.find((e) => e.type === "done")?.ts);
  useEffect(() => {
    refreshInbox();
    const t = setInterval(refreshInbox, 60_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!lastDone) return;
    const t = setTimeout(refreshInbox, 1500); // the file lands just before the done event
    return () => clearTimeout(t);
  }, [lastDone]);
}

// ---- opening an item ----------------------------------------------------------

async function mark(id: string, flags: { seen?: boolean; done?: boolean }) {
  const st = useInbox.getState();
  const now = Date.now() / 1000;
  st.set({ items: st.items.map((i) => i.id !== id ? i : {
    ...i, ...(flags.seen !== undefined ? { seen: flags.seen ? i.seen ?? now : null } : {}),
    ...(flags.done !== undefined ? { done: flags.done ? i.done ?? now : null } : {}),
  }) });
  if (!st.demo) await api("/inbox/mark", { id, ...flags }).catch(() => {});
}
export const setDone = (id: string, done: boolean) => mark(id, { done });

/** Open an inbox item in the modal: its text, and its form if it has one. */
export async function openItem(id: string) {
  const st = useInbox.getState();
  const base = st.items.find((i) => i.id === id);
  const who = base ? CREW[base.agent]?.name.split(" ")[0] : undefined;
  const kicker = base ? [KIND_LABEL[base.kind] ?? base.kind, who].filter(Boolean).join(" · ") : undefined;
  openModal({ key: id, title: base?.title ?? "Loading…", kicker, loading: true });
  try {
    const d: Detail = st.demo ? DEMO_DETAIL[id] : await api<Detail>(`/inbox/item?id=${encodeURIComponent(id)}`);
    if (!d || "error" in d) throw new Error("not found");
    mark(id, { seen: true });
    patchModal(id, {
      loading: false, title: d.title, markdown: d.markdown, form: d.form, result: d.result,
      item: { id, path: d.path },
      submit: d.form ? async (answers) => {
        const res = st.demo ? { ok: true, result: demoGrade(id, answers) }
          : await api<{ ok: boolean; result: FormResult | null }>("/inbox/submit", { id, answers });
        if (!res.ok) return { error: "The forge couldn't save that. Try again." };
        const s = useInbox.getState();
        s.set({ items: s.items.map((i) => i.id !== id ? i : { ...i, done: i.done ?? Date.now() / 1000, score: res.result?.score ?? null, total: res.result?.total ?? null }) });
        return { result: res.result, message: res.result?.total ? undefined : "Saved to your vault." };
      } : undefined,
    });
  } catch {
    patchModal(id, { loading: false, error: "Couldn't load this. Is the forge running?" });
  }
}

// ---- tell Sahrin --------------------------------------------------------------

export const RELAY_FORM: FormSpec = {
  submit: "Send to Sahrin",
  fields: [
    { id: "message", type: "textarea", required: true, label: "What should change?",
      placeholder: "e.g. Keep video outlines under 8 bullets. Lessons should focus on SAST until Friday.",
      help: "Sahrin turns this into standing notes the benders read before every run, and replies in your inbox. No customer details." },
  ],
};
export function openRelay() {
  openModal({
    key: "relay", title: "Tell Sahrin", kicker: "Relay to the team",
    markdown: "Changes in priorities, preferences or corrections. She decides who needs to know.",
    form: RELAY_FORM,
    submit: async (a) => {
      if (useInbox.getState().demo) return { message: "Demo mode: nothing was sent. With the forge running, Sahrin relays it and replies in your inbox." };
      const r = await api<{ ok: boolean; reason?: string }>("/relay", { message: a.message }).catch(() => ({ ok: false, reason: "The forge isn't running." }));
      return r.ok ? { message: "Sent. Sahrin will relay it and reply in your inbox." } : { error: r.reason ?? "Not sent." };
    },
  });
}

// ---- demo mode: sample items, graded in the browser, nothing sent --------------

const now = () => Date.now() / 1000;
const DEMO_FORM: FormSpec = {
  title: "Quiz", submit: "Check answers", graded: true,
  fields: [
    { id: "q1", type: "choice", label: "Where does secrets detection look for leaked keys?", options: ["Only the latest commit", "The full git history", "Only .env files"] },
    { id: "q2", type: "multi", label: "Which of these count as secrets? Pick two.", options: ["API keys", "README text", "Private keys", "Package names"] },
    { id: "q3", type: "scale", label: "How confident are you explaining this in a demo?", min: 1, max: 5, labels: ["Shaky", "Ready"] },
    { id: "q4", type: "textarea", label: "Your one-line pitch for a non-technical buyer", placeholder: "Plain words." },
  ],
};
const DEMO_KEY: Record<string, { answer: unknown; explain: string }> = {
  q1: { answer: "The full git history", explain: "A key removed later still sits in old commits." },
  q2: { answer: ["API keys", "Private keys"], explain: "Credentials, not ordinary text or names." },
};
const DEMO_DETAIL: Record<string, Detail> = {};
function demoGrade(_id: string, a: Answers): FormResult {
  const norm = (v: unknown) => String(v).trim().toLowerCase();
  const fields: Record<string, FieldResult> = {};
  for (const f of DEMO_FORM.fields) {
    const k = DEMO_KEY[f.id], given = a[f.id];
    if (!k) { fields[f.id] = { given }; continue; }
    const correct = Array.isArray(k.answer)
      ? Array.isArray(given) && given.length === k.answer.length && k.answer.every((x) => (given as unknown[]).map(norm).includes(norm(x)))
      : norm(given) === norm(k.answer);
    fields[f.id] = { given, correct, answer: k.answer, explain: k.explain };
  }
  const graded = Object.values(fields).filter((f) => "correct" in f);
  return { score: graded.filter((f) => f.correct).length, total: graded.length, fields };
}

/** Called by demo mode: fill the inbox with samples. */
export function startDemoInbox() {
  if (useInbox.getState().demo) return;
  const t = now();
  const items: InboxItem[] = [
    { id: "demo/lesson", kind: "lesson", agent: "scholar", title: "Secrets detection, in plain words", created: t - 600, seen: null, done: null, has_form: true, needs_nick: false, score: null, total: null },
    { id: "demo/digest", kind: "digest", agent: "aide", title: "Digest: today", created: t - 3600, seen: null, done: null, has_form: false, needs_nick: true, score: null, total: null },
    { id: "demo/help", kind: "help", agent: "aide", title: "Help: Kael's outline ran out of turns", created: t - 7200, seen: t - 7000, done: null, has_form: false, needs_nick: false, score: null, total: null },
  ];
  Object.assign(DEMO_DETAIL, {
    "demo/lesson": { ...items[0], form: DEMO_FORM, result: null, markdown:
`Secrets detection finds keys, tokens and passwords that were committed to code.

## The concept
A secret is anything that grants access: an API key, a private key, a database password. Once it is pushed, it lives in **git history** even after you delete the line.

## In a demo (60 seconds)
1. Open a repo with a finding.
2. Show the commit where the key first appeared.
3. Say: "Rotating it is the fix. Deleting the line is not."

| Leaks | Not a leak |
| --- | --- |
| \`AKIA...\` keys | Package names |
| PEM private keys | README text |

> [!tip]- Analogy for a buyer
> It is a spare house key left under the mat. Moving the mat does not help once someone has copied it.

Take the quiz below when you are ready.` },
    "demo/digest": { ...items[1], form: null, result: null, markdown:
`## Needs you
- Mirelle's lesson quiz is waiting.

## The team
- **Mirelle** wrote today's lesson on secrets detection. Looks good.
- **Kael** ran out of turns on the outline. I queued one narrower retry.
- **Tovan** wrote the morning brief. Looks good.

## Tomorrow
Morning brief 06:45, daily lesson 12:00.

## Spend
$3.20 of $18 this month.` },
    "demo/help": { ...items[2], form: null, result: null, markdown:
`## What happened
Kael's outline stopped at 20 turns.

## Why
He searched all of Content/ instead of reading the plan he was given.

## What I did
Queued one retry that names the two files to read.

## What Nick should do
Nothing. The retry is queued.` },
  });
  useInbox.getState().set({ demo: true, loaded: true, offline: false, items });
  setTimeout(() => toast({ title: items[0].title, body: "Lesson from Mirelle · has a form", action: { label: "Open", run: () => openItem(items[0].id) } }), 1500);
}
