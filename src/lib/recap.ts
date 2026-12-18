"use client";

import { createPersistedStore } from "./store";
import { ms } from "./i18n/ms";

export interface Review {
  rating: number;
  positives: string[];
  comment: string;
  anonymous: boolean;
}

export interface RecapState {
  goals: boolean[];
  review?: Review;
}

const store = createPersistedStore<Record<string, RecapState>>("IPAKSI.AI:recaps");

const initial = (): RecapState => ({ goals: ms.recap.goals.map((_, i) => i < 2) });

export function useRecap(sessionId: string): RecapState | undefined {
  const all = store.useValue();
  if (all === undefined) return undefined;
  return all?.[sessionId] ?? initial();
}

function patch(sessionId: string, fn: (s: RecapState) => RecapState) {
  const all = store.get() ?? {};
  store.set({ ...all, [sessionId]: fn(all[sessionId] ?? initial()) });
}

export function toggleGoal(sessionId: string, index: number) {
  patch(sessionId, (s) => ({ ...s, goals: s.goals.map((g, i) => (i === index ? !g : g)) }));
}

export function submitReview(sessionId: string, review: Review) {
  patch(sessionId, (s) => ({ ...s, review }));
}
