"use client";
import { useId, useState } from "react";
import type { Answers, Field, FormResult, FormSpec } from "@/lib/inbox";
import { Markup } from "./Markup";

/**
 * Any intake form from a spec: quizzes (graded by the forge), drills, check-ins, a message
 * to Sahrin. Field types: text, textarea, choice, multi, scale, number, date, checkbox, info.
 * `onSubmit` returns a graded result to show, a message, or an error.
 */
export function IntakeForm({ spec, initial, onSubmit }: {
  spec: FormSpec; initial?: FormResult | null;
  onSubmit?: (a: Answers) => Promise<{ result?: FormResult | null; message?: string; error?: string }>;
}) {
  const [answers, setAnswers] = useState<Answers>(() => initial ? Object.fromEntries(Object.entries(initial.fields).map(([k, v]) => [k, v.given])) : {});
  const [result, setResult] = useState<FormResult | null>(initial ?? null);
  const [status, setStatus] = useState<{ busy?: boolean; message?: string; error?: string }>({});
  const [missing, setMissing] = useState<string[]>([]);
  const locked = !!result?.total;

  if (spec.error) return <p className="text-sm text-critical">{spec.title}: {spec.error}</p>;
  const set = (id: string, v: unknown) => setAnswers((a) => ({ ...a, [id]: v }));
  const empty = (v: unknown) => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const miss = spec.fields.filter((f) => f.required && f.type !== "info" && empty(answers[f.id])).map((f) => f.id);
    setMissing(miss);
    if (miss.length || !onSubmit) return;
    setStatus({ busy: true });
    try {
      const r = await onSubmit(answers);
      if (r.result) setResult(r.result);
      setStatus({ message: r.message, error: r.error });
    } catch {
      setStatus({ error: "Something went wrong. Try again." });
    }
  };
  const retry = () => { setResult(null); setAnswers({}); setStatus({}); };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {spec.title && <h3 className="text-base font-semibold">{spec.title}</h3>}
      {result?.total ? (
        <div role="status" className={`rounded-md border p-3 text-sm ${result.score === result.total ? "border-good/50 bg-good/10" : "border-line bg-grid/40"}`}>
          <span className="text-lg font-semibold tabular-nums">{result.score} / {result.total}</span>{" "}
          {result.score === result.total ? "All correct." : "Read the notes under each miss, then try again when you're ready."}
        </div>
      ) : null}

      {spec.fields.map((f, i) => (
        <FieldView key={f.id} n={i + 1} f={f} value={answers[f.id]} onChange={(v) => set(f.id, v)}
          locked={locked} invalid={missing.includes(f.id)} res={result?.fields[f.id]} />
      ))}

      <div className="flex flex-wrap items-center gap-3">
        {!locked && onSubmit && (
          <button type="submit" disabled={status.busy}
            className="min-h-11 rounded-md bg-ink px-4 text-sm font-semibold text-page hover:opacity-90 disabled:opacity-50">
            {status.busy ? "Sending…" : spec.submit ?? "Submit"}
          </button>
        )}
        {locked && <button type="button" onClick={retry} className="min-h-11 rounded-md border border-line px-4 text-sm hover:bg-grid/50">Try again</button>}
        {missing.length > 0 && <span className="text-sm text-critical">Fill in the required fields.</span>}
        {status.message && <span role="status" className="text-sm text-ink-2">{status.message}</span>}
        {status.error && <span role="alert" className="text-sm text-critical">{status.error}</span>}
      </div>
    </form>
  );
}

function FieldView({ n, f, value, onChange, locked, invalid, res }: {
  n: number; f: Field; value: unknown; onChange: (v: unknown) => void; locked: boolean; invalid: boolean;
  res?: { correct?: boolean; answer?: unknown; explain?: string | null };
}) {
  const id = useId();
  if (f.type === "info") return <div className="rounded-md bg-grid/40 p-3 text-sm"><Markup>{f.label}</Markup></div>;
  const input = "w-full rounded-md border border-line bg-page px-3 py-2 text-sm text-ink outline-none focus:border-ink-2 disabled:opacity-70";
  const label = <>{f.label}{f.required && <span className="text-critical" aria-hidden> *</span>}</>;
  const graded = res && "correct" in res;
  const verdict = graded && (
    <div className={`mt-2 rounded-md p-2 text-sm ${res!.correct ? "bg-good/10 text-ink" : "bg-critical/10 text-ink"}`}>
      <strong>{res!.correct ? "✓ Correct." : `✗ Answer: ${Array.isArray(res!.answer) ? res!.answer.join(", ") : String(res!.answer)}.`}</strong>
      {res!.explain && <span className="text-ink-2"> {res!.explain}</span>}
    </div>
  );
  const help = f.help && <p id={`${id}-help`} className="mt-1 text-xs text-muted">{f.help}</p>;
  const described = f.help ? `${id}-help` : undefined;

  if (f.type === "choice" || f.type === "multi" || f.type === "scale") {
    const opts = f.type === "scale"
      ? Array.from({ length: (f.max ?? 5) - (f.min ?? 1) + 1 }, (_, i) => String((f.min ?? 1) + i))
      : f.options ?? [];
    const multi = f.type === "multi";
    const picked = (o: string) => multi ? Array.isArray(value) && value.includes(o) : String(value ?? "") === o;
    const pick = (o: string) => multi
      ? onChange(picked(o) ? (value as string[]).filter((x) => x !== o) : [...(Array.isArray(value) ? value : []), o])
      : onChange(f.type === "scale" ? Number(o) : o);
    return (
      <fieldset aria-invalid={invalid || undefined} aria-describedby={described}>
        <legend className="mb-2 text-sm font-medium"><span className="text-muted">{n}. </span>{label}</legend>
        <div className={f.type === "scale" ? "flex flex-wrap items-center gap-2" : "grid gap-2"}>
          {f.type === "scale" && f.labels?.[0] && <span className="text-xs text-muted">{f.labels[0]}</span>}
          {opts.map((o) => (
            <label key={o} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm ${
              picked(o) ? "border-ink-2 bg-grid/60" : "border-line hover:bg-grid/40"} ${locked ? "cursor-default" : ""}`}>
              <input type={multi ? "checkbox" : "radio"} name={`${id}-${f.id}`} checked={picked(o)} disabled={locked}
                onChange={() => pick(o)} className="accent-current" />
              {o}
            </label>
          ))}
          {f.type === "scale" && f.labels?.[1] && <span className="text-xs text-muted">{f.labels[1]}</span>}
        </div>
        {help}{verdict}
      </fieldset>
    );
  }
  if (f.type === "checkbox") {
    return (
      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={!!value} disabled={locked} onChange={(e) => onChange(e.target.checked)} aria-describedby={described} />
          {label}
        </label>
        {help}{verdict}
      </div>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium"><span className="text-muted">{n}. </span>{label}</label>
      {f.type === "textarea" ? (
        <textarea id={id} rows={4} className={input} value={String(value ?? "")} disabled={locked} placeholder={f.placeholder ?? undefined}
          aria-invalid={invalid || undefined} aria-describedby={described} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} className={input}
          value={String(value ?? "")} disabled={locked} placeholder={f.placeholder ?? undefined}
          aria-invalid={invalid || undefined} aria-describedby={described}
          onChange={(e) => onChange(f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} />
      )}
      {help}{verdict}
    </div>
  );
}
