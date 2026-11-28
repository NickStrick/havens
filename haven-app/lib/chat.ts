"use client";
import { create } from "zustand";
import { FORGE_HTTP } from "./forge";
import { useInbox } from "./inbox";

// Chat with Sahrin. The forge streams her reply as newline-delimited JSON. The transcript is
// kept in this browser only (never the vault). A change for the team comes back as a
// <relay>...</relay> suggestion, which Nick confirms with a button (POST /relay).

export type ChatMsg = {
  id: number; role: "user" | "assistant"; text: string;
  reading?: string[];                    // files she looked at for this reply
  relay?: { text: string; state: "suggested" | "sending" | "sent" | "dismissed" | "error"; note?: string };
  error?: string; pending?: boolean; cost?: number | null;
};
type Store = {
  open: boolean; busy: boolean; messages: ChatMsg[];
  setOpen: (o: boolean) => void;
};
const KEY = "ellora.chat";
const load = (): ChatMsg[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; }
};
const save = (m: ChatMsg[]) => {
  try { localStorage.setItem(KEY, JSON.stringify(m.filter((x) => !x.pending).slice(-50))); } catch { /* not kept */ }
};

export const useChat = create<Store>((set) => ({
  open: false, busy: false, messages: [],
  setOpen: (open) => set((s) => ({ open, messages: open && !s.messages.length ? load() : s.messages })),
}));
export const openChat = () => useChat.getState().setOpen(true);

let nextId = Date.now();
const patch = (id: number, p: Partial<ChatMsg> | ((m: ChatMsg) => Partial<ChatMsg>)) =>
  useChat.setState((s) => ({ messages: s.messages.map((m) => (m.id === id ? { ...m, ...(typeof p === "function" ? p(m) : p) } : m)) }));

/** Pull a <relay> suggestion out of the reply text. */
export function splitRelay(text: string): { body: string; relay: string | null } {
  const m = text.match(/<relay>([\s\S]*?)(<\/relay>|$)/i);
  if (!m) return { body: text, relay: null };
  return { body: text.replace(m[0], "").trim(), relay: m[2] ? m[1].trim() : null };
}

export async function send(text: string) {
  const st = useChat.getState();
  if (st.busy || !text.trim()) return;
  const user: ChatMsg = { id: nextId++, role: "user", text: text.trim() };
  const reply: ChatMsg = { id: nextId++, role: "assistant", text: "", pending: true, reading: [] };
  const history = [...st.messages.filter((m) => !m.error), user];
  useChat.setState({ busy: true, messages: [...st.messages, user, reply] });

  try {
    if (useInbox.getState().demo) await demoReply(reply.id, user.text);
    else {
      const r = await fetch(`${FORGE_HTTP}/chat`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map((m) => ({ role: m.role, text: m.role === "assistant" ? splitRelay(m.text).body : m.text })) }),
      });
      if (!r.ok || !r.body) throw new Error(String(r.status));
      const reader = r.body.getReader(), dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const l of lines) if (l.trim()) apply(reply.id, JSON.parse(l));
      }
    }
  } catch {
    patch(reply.id, { error: "Couldn't reach Sahrin. Is the forge running?" });
  }
  patch(reply.id, (m) => {
    const { body, relay } = splitRelay(m.text);
    return { pending: false, text: body, relay: relay ? { text: relay, state: "suggested" } : undefined };
  });
  useChat.setState({ busy: false });
  save(useChat.getState().messages);
}

function apply(id: number, ev: { t: string; v?: string; cost?: number | null }) {
  if (ev.t === "text") patch(id, (m) => ({ text: m.text + (ev.v ?? "") }));
  else if (ev.t === "tool") patch(id, (m) => ({ reading: [...(m.reading ?? []), ev.v ?? ""] }));
  else if (ev.t === "error") patch(id, { error: ev.v });
  else if (ev.t === "done") patch(id, { cost: ev.cost });
}

/** Send a suggested relay to the team, once Nick confirms it. */
export async function confirmRelay(id: number) {
  const m = useChat.getState().messages.find((x) => x.id === id);
  if (!m?.relay) return;
  patch(id, { relay: { ...m.relay, state: "sending" } });
  let note: string, state: "sent" | "error";
  if (useInbox.getState().demo) { state = "sent"; note = "Demo mode: nothing was sent."; }
  else {
    const r = await fetch(`${FORGE_HTTP}/relay`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: m.relay.text }),
    }).then((x) => x.json()).catch(() => ({ ok: false, reason: "The forge isn't running." }));
    state = r.ok ? "sent" : "error";
    note = r.ok ? "Relayed. Her reply will land in your inbox." : r.reason ?? "Not sent.";
  }
  patch(id, { relay: { ...m.relay, state, note } });
  save(useChat.getState().messages);
}
export function dismissRelay(id: number) {
  patch(id, (m) => ({ relay: m.relay && { ...m.relay, state: "dismissed" } }));
  save(useChat.getState().messages);
}
export function clearChat() {
  useChat.setState({ messages: [] });
  save([]);
}

// ---- demo mode: a scripted reply, typed out locally, nothing sent -----------------
async function demoReply(id: number, text: string) {
  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const wantsChange = /\b(tell|make|change|stop|start|keep|focus|prefer|should)\b/i.test(text);
  apply(id, { t: "tool", v: "Read Agents/Digest/today.md" });
  await sleep(500);
  const reply = wantsChange
    ? "Got it. That's a standing change, so the team should hear it from me. Confirm below and I'll relay it.\n\n<relay>" + text + "</relay>"
    : "Quiet day so far. Mirelle wrote the secrets lesson and its quiz is waiting for you. Kael's outline needed one retry, which I queued. Everything else is on schedule. **Demo mode:** this reply is scripted.";
  for (const word of reply.split(/(?<=\s)/)) { apply(id, { t: "text", v: word }); await sleep(28); }
  apply(id, { t: "done", cost: 0 });
}
