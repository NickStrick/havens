"use client";
import { useEffect, useRef } from "react";
import { closeModal, useModal } from "@/lib/modal";
import { setDone, useInbox } from "@/lib/inbox";
import { IntakeForm } from "./IntakeForm";
import { Markup } from "./Markup";

/** The app's one modal. A native <dialog>: Escape closes it and focus stays inside. */
export function Modal() {
  const req = useModal((s) => s.req);
  const ref = useRef<HTMLDialogElement>(null);
  const done = useInbox((s) => (req?.item ? s.items.find((i) => i.id === req.item!.id)?.done : null));

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (req && !d.open) d.showModal();
    if (!req && d.open) d.close();
  }, [req]);

  return (
    <dialog ref={ref} onClose={closeModal} aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === ref.current) closeModal(); }} // click on the backdrop
      className="m-auto h-full max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/60 sm:h-auto sm:max-h-[88vh] sm:max-w-2xl">
      {req && (
        <div className="flex h-full flex-col overflow-hidden border border-line bg-surface text-ink shadow-2xl sm:max-h-[88vh] sm:rounded-xl">
          <header className="flex items-start gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0 flex-1">
              {req.kicker && <p className="text-xs font-semibold uppercase tracking-wider text-muted">{req.kicker}</p>}
              <h2 id="modal-title" className="text-lg font-semibold leading-snug">{req.title}</h2>
            </div>
            <button type="button" onClick={closeModal} aria-label="Close"
              className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-md text-xl text-ink-2 hover:bg-grid/60">×</button>
          </header>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
            {req.loading && <p className="text-sm text-muted">Loading…</p>}
            {req.error && <p role="alert" className="text-sm text-critical">{req.error}</p>}
            {req.markdown && <Markup>{req.markdown}</Markup>}
            {req.form && (
              <section className={req.markdown ? "border-t border-line pt-5" : undefined}>
                <IntakeForm key={req.key} spec={req.form} initial={req.result} onSubmit={req.submit} />
              </section>
            )}
          </div>

          {req.item && !req.loading && !req.error && (
            <footer className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3 text-sm">
              <button type="button" onClick={() => setDone(req.item!.id, !done)}
                className="min-h-11 rounded-md border border-line px-3 hover:bg-grid/50">
                {done ? "✓ Done · mark not done" : "Mark done"}
              </button>
              {req.item.path && (
                <a href={`obsidian://open?path=${encodeURIComponent(req.item.path)}`} className="text-ink-2 underline-offset-4 hover:underline">
                  Open in Obsidian
                </a>
              )}
            </footer>
          )}
        </div>
      )}
    </dialog>
  );
}
