"use client";
import { create } from "zustand";

export type Toast = { id: number; title: string; body?: string; action?: { label: string; run: () => void } };
type Store = { toasts: Toast[] };
export const useToasts = create<Store>(() => ({ toasts: [] }));

let next = 1;
/** Show a short notice in the corner. It leaves on its own after 9 seconds. */
export function toast(t: Omit<Toast, "id">) {
  const id = next++;
  useToasts.setState((s) => ({ toasts: [...s.toasts, { ...t, id }].slice(-4) }));
  setTimeout(() => dismiss(id), 9000);
}
export const dismiss = (id: number) => useToasts.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
