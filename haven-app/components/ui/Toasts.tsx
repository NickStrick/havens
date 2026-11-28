"use client";
import { dismiss, useToasts } from "@/lib/toast";

/** New-item notices, top-center (clear of the map controls and the chat), announced to screen readers. */
export function Toasts() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed left-1/2 top-14 z-[60] -translate-x-1/2 flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="toast-in pointer-events-auto rounded-lg border border-line bg-surface p-3 text-sm text-ink shadow-xl">
          <div className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug">{t.title}</p>
              {t.body && <p className="mt-0.5 text-ink-2">{t.body}</p>}
            </div>
            <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="-m-1 grid h-8 w-8 place-items-center rounded text-ink-2 hover:bg-grid/60">×</button>
          </div>
          {t.action && (
            <button type="button" onClick={() => { t.action!.run(); dismiss(t.id); }}
              className="mt-2 min-h-9 rounded-md bg-ink px-3 text-xs font-semibold text-page hover:opacity-90">{t.action.label}</button>
          )}
        </div>
      ))}
    </div>
  );
}
