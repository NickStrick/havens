"use client";
import { create } from "zustand";
import type { Answers, FormResult, FormSpec } from "./inbox";

/**
 * One app-wide modal for anything Nick reads or fills in: a lesson, a quiz, a digest,
 * a message to Sahrin. Give it markdown, a form spec, or both. `submit` decides what
 * happens with the answers and can return a graded result.
 */
export type ModalReq = {
  key: string;                  // identity: a patch for another key is ignored
  title: string;
  kicker?: string;              // small line above the title, e.g. "Lesson · Mirelle"
  markdown?: string;
  form?: FormSpec | null;
  result?: FormResult | null;   // an earlier graded attempt
  submit?: (answers: Answers) => Promise<{ result?: FormResult | null; message?: string; error?: string }>;
  item?: { id: string; path?: string }; // an inbox item: shows done / open-in-Obsidian actions
  loading?: boolean;
  error?: string;
};

type Store = { req: ModalReq | null };
export const useModal = create<Store>(() => ({ req: null }));

export const openModal = (req: ModalReq) => useModal.setState({ req });
export const closeModal = () => useModal.setState({ req: null });
/** Update the open modal, only if it still shows `key` (a slow load must not replace a newer one). */
export const patchModal = (key: string, p: Partial<ModalReq>) =>
  useModal.setState((s) => (s.req?.key === key ? { req: { ...s.req, ...p } } : s));
