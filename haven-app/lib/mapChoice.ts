"use client";
import { useEffect } from "react";
import { create } from "zustand";
import { DEFAULT_MAP, TEMPLATES } from "./maps";

// Which map template Ellora uses. Kept in this browser; the agents never see it.
const KEY = "ellora.map";
type Store = { id: string; ready: boolean; choose: (id: string) => void };

export const useMapChoice = create<Store>((set) => ({
  id: DEFAULT_MAP, ready: false,
  choose: (id) => {
    try { localStorage.setItem(KEY, id); } catch { /* not saved, still applied */ }
    set({ id });
  },
}));

/** Read the saved choice once on the client. Until then `ready` is false. */
export function useLoadMapChoice() {
  useEffect(() => {
    if (useMapChoice.getState().ready) return;
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked: default map */ }
    useMapChoice.setState({ ready: true, ...(saved && TEMPLATES.some((t) => t.id === saved) ? { id: saved } : {}) });
  }, []);
}
