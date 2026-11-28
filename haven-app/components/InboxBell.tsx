"use client";
import { useEffect, useRef, useState } from "react";
import { CREW } from "@/lib/districts";
import { KIND_LABEL, openItem, openRelay, useInbox, type InboxItem } from "@/lib/inbox";

type Filter = "todo" | "all";

/** The inbox button with an unread count, a list of what's waiting, and "Tell Sahrin". */
export function InboxBell({ tone = "app" }: { tone?: "app" | "town" }) {
  const items = useInbox((s) => s.items);
  const offline = useInbox((s) => s.offline);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("todo");
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  const unread = items.filter((i) => !i.seen && !i.done).length;
  const todo = items.filter((i) => !i.done && (i.has_form || i.needs_nick || !i.seen));
  const shown = filter === "todo" ? todo : items;
  const askPermission = async () => setPerm(await Notification.requestPermission());
  const town = tone === "town";

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="true"
        aria-label={`Inbox${unread ? `, ${unread} new` : ""}`}
        className={`relative flex min-h-9 items-center gap-1.5 rounded-md px-2.5 text-sm ${town ? "text-[#e8e2d0] hover:bg-white/10" : "text-ink-2 hover:bg-grid/60"}`}>
        <span aria-hidden>🔔</span> Inbox
        {unread > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#d03b3b] px-1 text-[11px] font-semibold text-white tabular-nums">{unread}</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-surface text-ink shadow-2xl">
          <div className="flex items-center gap-2 border-b border-line p-2">
            {(["todo", "all"] as Filter[]).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                className={`min-h-9 rounded-md px-3 text-xs font-semibold ${filter === f ? "bg-grid text-ink" : "text-ink-2 hover:bg-grid/50"}`}>
                {f === "todo" ? `To do (${todo.length})` : `All (${items.length})`}
              </button>
            ))}
            <button type="button" onClick={() => { setOpen(false); openRelay(); }}
              className="ml-auto min-h-9 rounded-md bg-ink px-3 text-xs font-semibold text-page hover:opacity-90">Tell Sahrin</button>
          </div>

          <ul className="max-h-[60vh] overflow-y-auto">
            {offline && <li className="p-4 text-sm text-ink-2">The forge isn&apos;t running, so the inbox can&apos;t load.</li>}
            {!offline && shown.length === 0 && <li className="p-4 text-sm text-ink-2">{filter === "todo" ? "Nothing waiting. Nice." : "Nothing in the last 30 days."}</li>}
            {shown.map((i) => <Row key={i.id} i={i} onOpen={() => { setOpen(false); openItem(i.id); }} />)}
          </ul>

          {perm === "default" && (
            <div className="border-t border-line p-2 text-xs text-ink-2">
              <button type="button" onClick={askPermission} className="min-h-9 rounded-md px-2 underline-offset-4 hover:underline">
                Turn on desktop alerts for new lessons and quizzes
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Row({ i, onOpen }: { i: InboxItem; onOpen: () => void }) {
  const who = CREW[i.agent];
  const when = new Date(i.created * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  return (
    <li className="border-b border-line last:border-b-0">
      <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-grid/40">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: !i.seen && !i.done ? "#d03b3b" : "transparent" }} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm ${!i.seen && !i.done ? "font-semibold" : ""}`}>{i.title}</span>
          <span className="block text-xs text-muted">
            <span style={{ color: who?.color }}>{who?.name.split(" ")[0] ?? i.agent}</span>
            {" · "}{KIND_LABEL[i.kind] ?? i.kind} · {when}
          </span>
        </span>
        <span className="shrink-0 text-xs">
          {i.done ? (i.total ? <span className="tabular-nums text-ink-2">{i.score}/{i.total}</span> : <span className="text-ink-2">✓</span>)
            : i.has_form ? <span className="rounded bg-[#3987e5]/15 px-1.5 py-0.5 text-[#3987e5]">To answer</span>
            : i.needs_nick ? <span className="rounded bg-[#eda100]/15 px-1.5 py-0.5 text-[#b07800]">Needs you</span> : null}
        </span>
      </button>
    </li>
  );
}
