"use client";

import { createPersistedStore } from "./store";

export interface JournalEntry {
  id: string;
  at: number;
  prompt: string;
  text: string;
}

const store = createPersistedStore<JournalEntry[]>("IPAKSI.AI:journal");

export function useJournal(): JournalEntry[] | undefined {
  const v = store.useValue();
  return v === undefined ? undefined : (v ?? []);
}

export function addJournalEntry(prompt: string, text: string) {
  const id = Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  store.set([{ id, at: Date.now(), prompt, text }, ...(store.get() ?? [])]);
}

export function deleteJournalEntry(id: string) {
  store.set((store.get() ?? []).filter((e) => e.id !== id));
}
