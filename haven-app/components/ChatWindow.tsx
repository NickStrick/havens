"use client";
import { useEffect, useRef, useState } from "react";
import { clearChat, confirmRelay, dismissRelay, send, splitRelay, useChat, type ChatMsg } from "@/lib/chat";
import { portrait } from "@/lib/sprites";
import { Markup } from "./ui/Markup";

/** A docked chat with Sahrin, bottom-right. Escape or × closes it; the transcript stays. */
export function ChatWindow() {
  const { open, busy, messages, setOpen } = useChat();
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const face = portrait("aide");

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }); }, [messages]);

  if (!open) return null;
  const submit = () => { if (!busy && draft.trim()) { send(draft); setDraft(""); } };

  return (
    <section role="dialog" aria-label="Chat with Sahrin" onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      className="fixed inset-x-0 bottom-0 z-[55] flex h-[min(36rem,85vh)] flex-col border border-line bg-surface text-ink shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-[24rem] sm:rounded-xl">
      <header className="flex items-center gap-3 border-b border-line px-3 py-2.5">
        {face
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={face} alt="" className="h-9 w-9 rounded-md border-2 border-[#efe2b8] object-cover" />
          : <span className="grid h-9 w-9 place-items-center rounded-md bg-[#efe2b8] font-bold text-black" aria-hidden>S</span>}
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-tight">Sahrin</h2>
          <p className="text-xs text-muted">{busy ? "Thinking…" : "Executive Assistant · reads the vault, writes nothing"}</p>
        </div>
        {messages.length > 0 && (
          <button type="button" onClick={clearChat} disabled={busy} className="min-h-9 rounded-md px-2 text-xs text-ink-2 hover:bg-grid/60 disabled:opacity-50">Clear</button>
        )}
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-9 w-9 place-items-center rounded-md text-lg text-ink-2 hover:bg-grid/60">×</button>
      </header>

      <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-3 py-3" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-2 text-sm text-ink-2">
            <p>Ask how the team is doing, what&apos;s waiting on you, or tell me what should change. I&apos;ll suggest a relay and you confirm it.</p>
            <div className="flex flex-wrap gap-1.5">
              {["What did everyone do today?", "What's waiting on me?", "Focus lessons on SAST this week."].map((q) => (
                <button key={q} type="button" onClick={() => send(q)} className="min-h-9 rounded-full border border-line px-3 text-xs hover:bg-grid/50">{q}</button>
              ))}
            </div>
            <p className="text-xs text-muted">Each reply is a small paid run that counts toward the monthly cap. Keep customer details out.</p>
          </div>
        )}
        {messages.map((m) => <Bubble key={m.id} m={m} />)}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex items-end gap-2 border-t border-line p-2">
        <label htmlFor="chat-input" className="sr-only">Message Sahrin</label>
        <textarea id="chat-input" ref={input} rows={1} value={draft} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }}
          placeholder="Message Sahrin" maxLength={2000}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-md border border-line bg-page px-3 py-2.5 text-sm outline-none focus:border-ink-2" />
        <button type="submit" disabled={busy || !draft.trim()}
          className="min-h-11 rounded-md bg-ink px-4 text-sm font-semibold text-page hover:opacity-90 disabled:opacity-40">Send</button>
      </form>
    </section>
  );
}

function Bubble({ m }: { m: ChatMsg }) {
  if (m.role === "user") {
    return <div className="ml-10 whitespace-pre-wrap rounded-lg bg-ink px-3 py-2 text-sm text-page">{m.text}</div>;
  }
  // while streaming, hide a half-written <relay> tag
  const body = m.pending ? splitRelay(m.text).body : m.text;
  return (
    <div className="mr-6 space-y-1.5">
      {m.reading && m.reading.length > 0 && (
        <p className="text-xs text-muted">Read {m.reading.length === 1 ? m.reading[0].replace(/^\w+ /, "") : `${m.reading.length} files`}</p>
      )}
      {(body || m.pending) && (
        <div className="rounded-lg bg-grid/60 px-3 py-2 text-sm">
          {body ? <Markup>{body}</Markup> : <span className="text-muted">…</span>}
        </div>
      )}
      {m.error && <p role="alert" className="text-xs text-critical">{m.error}</p>}
      {m.relay && m.relay.state !== "dismissed" && (
        <div className="rounded-lg border border-[#e6c27a]/60 bg-[#e6c27a]/10 p-2.5 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Relay to the team?</p>
          <p className="mt-1">{m.relay.text}</p>
          {m.relay.state === "suggested" || m.relay.state === "sending" ? (
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => confirmRelay(m.id)} disabled={m.relay.state === "sending"}
                className="min-h-9 rounded-md bg-ink px-3 text-xs font-semibold text-page hover:opacity-90 disabled:opacity-50">
                {m.relay.state === "sending" ? "Sending…" : "Relay it"}
              </button>
              <button type="button" onClick={() => dismissRelay(m.id)} className="min-h-9 rounded-md px-3 text-xs text-ink-2 hover:bg-grid/60">Not now</button>
            </div>
          ) : (
            <p className={`mt-1.5 text-xs ${m.relay.state === "error" ? "text-critical" : "text-ink-2"}`}>{m.relay.state === "sent" ? "✓ " : ""}{m.relay.note}</p>
          )}
        </div>
      )}
    </div>
  );
}

/** A button that opens the chat. */
export function ChatButton({ tone = "app" }: { tone?: "app" | "town" }) {
  const setOpen = useChat((s) => s.setOpen);
  return (
    <button type="button" onClick={() => setOpen(true)}
      className={`flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm ${tone === "town" ? "text-[#e8e2d0] hover:bg-white/10" : "text-ink-2 hover:bg-grid/60"}`}>
      <span aria-hidden>💬</span> Sahrin
    </button>
  );
}
